import type { Core } from '@strapi/strapi';
import { DEFAULT_LOCALE } from './_locales';
import { DEMO_STEPS } from './home';

/**
 * One-off conversion of existing Home `blocks.popular` entries into `blocks.demo-steps`.
 *
 * It runs at bootstrap (not from `database/migrations`) because those run before the
 * schema sync, when the demo-steps tables don't exist yet. Every locale and every
 * draft/published row is converted in place, keeping the block's position:
 * - the block header is moved over as-is;
 * - each linked service becomes a step (title, subtitle, description) that links to
 *   the service page, in the stored order;
 * - a block with no linked services gets the demo steps' copy for its locale, linked to
 *   a service of the same title when one exists.
 *
 * `blocks/popular.json` must stay until this has run on every environment; once its
 * component is deleted, Strapi drops the tables this reads from.
 */

type Knex = Core.Strapi['db']['connection'];
type StepInput = { title: string; subtitle?: string | null; description?: string | null; serviceId?: string | null };

const OLD_COMPONENT = 'blocks.popular';
const NEW_COMPONENT = 'blocks.demo-steps';

// pg/sqlite return [{ id }], mysql returns [id]
const insertId = async (trx: Knex, table: string, data: Record<string, unknown>): Promise<number> => {
  const [row] = await trx(table).insert(data, ['id']);
  return typeof row === 'object' ? row.id : row;
};

const linkedServiceSteps = async (trx: Knex, popularId: number): Promise<StepInput[]> => (
  trx('components_blocks_populars_services_lnk as l')
    .join('services as s', 's.id', 'l.service_id')
    .where('l.popular_id', popularId)
    .orderBy([{ column: 'l.service_ord' }, { column: 'l.id' }])
    .select('s.title', 's.subtitle', 's.description', 's.document_id as serviceId')
);

const demoServiceSteps = async (trx: Knex, locale: string): Promise<StepInput[]> => {
  const steps: StepInput[] = [];

  for (const step of DEMO_STEPS) {
    const copy = step[locale as keyof typeof step] ?? step[DEFAULT_LOCALE];
    const found = await trx('services')
      .where({ title: step[DEFAULT_LOCALE].title, locale: DEFAULT_LOCALE })
      .first('document_id');
    steps.push({ ...copy, serviceId: found?.document_id ?? null });
  }

  return steps;
};

const insertStep = async (trx: Knex, blockId: number, step: StepInput, order: number) => {
  const stepId = await insertId(trx, 'components_home_demo_steps', {
    title: step.title,
    subtitle: step.subtitle ?? null,
    description: step.description ?? null,
  });

  await trx('components_blocks_demo_steps_cmps').insert({
    entity_id: blockId, cmp_id: stepId, component_type: 'home.demo-step', field: 'steps', order,
  });

  if (step.serviceId) {
    const actionId = await insertId(trx, 'components_shared_actions', {
      link: `/services/${step.serviceId}`, is_external: false,
    });
    await trx('components_home_demo_steps_cmps').insert({
      entity_id: stepId, cmp_id: actionId, component_type: 'shared.action', field: 'action', order: 1,
    });
  }
};

export default async function migratePopularToDemoSteps(strapi: Core.Strapi): Promise<void> {
  const knex = strapi.db.connection;

  if (!(await knex.schema.hasTable('components_blocks_populars'))) return;

  const converted = await knex.transaction(async (trx) => {
    const rows = await trx('homes_cmps as c')
      .join('homes as h', 'h.id', 'c.entity_id')
      .where({ 'c.component_type': OLD_COMPONENT, 'c.field': 'blocks' })
      .select('c.id', 'c.cmp_id as popularId', 'h.locale');

    for (const row of rows) {
      const blockId = await insertId(trx, 'components_blocks_demo_steps', {});

      // the header component row is reused; only its link moves to the new block
      const headerLinks = await trx('components_blocks_populars_cmps')
        .where({ entity_id: row.popularId, field: 'header' })
        .select('cmp_id', 'component_type', 'field', 'order');
      if (headerLinks.length) {
        await trx('components_blocks_demo_steps_cmps').insert(
          headerLinks.map((link) => ({ ...link, entity_id: blockId })),
        );
      }

      const linked = await linkedServiceSteps(trx, row.popularId);
      const steps = linked.length ? linked : await demoServiceSteps(trx, row.locale);
      for (const [index, step] of steps.entries()) {
        await insertStep(trx, blockId, step, index + 1);
      }

      await trx('homes_cmps').where({ id: row.id }).update({ component_type: NEW_COMPONENT, cmp_id: blockId });

      await trx('components_blocks_populars_services_lnk').where({ popular_id: row.popularId }).del();
      await trx('components_blocks_populars_cmps').where({ entity_id: row.popularId }).del();
      await trx('components_blocks_populars').where({ id: row.popularId }).del();
    }

    return rows.length;
  });

  if (converted) {
    strapi.log.info(`[migration:home-demo-steps] Converted ${converted} popular block(s) into demo steps.`);
  }
}

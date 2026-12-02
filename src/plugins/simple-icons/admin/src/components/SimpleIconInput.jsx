import * as React from 'react';
import {
  Box, Field, Flex, TextInput, Typography,
} from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';

const SIMPLE_ICONS_URL = 'https://simpleicons.org';
const SEARCH_DEBOUNCE_MS = 250;

const iconStyle = (hex) => ({ width: 24, height: 24, fill: `#${hex}` });

function Icon({ icon }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={icon.title} style={iconStyle(icon.hex)}>
      <path d={icon.path} />
    </svg>
  );
}

const SimpleIconInput = React.forwardRef(({
  name, value, onChange, error, required, disabled, label, labelAction,
}, ref) => {
  const { get } = useFetchClient();
  const [results, setResults] = React.useState([]);
  const slug = value ?? '';

  React.useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { data } = await get('/simple-icons/search', { params: { q: slug } });
        if (!cancelled) setResults(data.data);
      } catch {
        if (!cancelled) setResults([]);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [get, slug]);

  const select = (nextSlug) => onChange({ target: { name, value: nextSlug, type: 'string' } });
  const selected = results.find((icon) => icon.slug === slug);

  return (
    <Field.Root name={name} id={name} error={error} required={required}>
      <Flex direction="column" alignItems="stretch" gap={2}>
        <Field.Label action={labelAction}>{label ?? 'Simple Icon'}</Field.Label>
        <TextInput
          ref={ref}
          value={slug}
          disabled={disabled}
          placeholder="e.g. react, postgresql, kubernetes"
          onChange={(event) => select(event.target.value.trim().toLowerCase())}
        />
        <Typography variant="pi" textColor="neutral600">
          A brand logo from the Simple Icons set, shown in the brand colour. Type the icon slug (the
          lowercase name in the icon&apos;s URL, e.g. &quot;postgresql&quot;) or search below and pick one. Browse
          all icons and their slugs at{' '}
          <a href={SIMPLE_ICONS_URL} target="_blank" rel="noopener noreferrer">simpleicons.org</a>.
          Upload a custom logo instead if the icon doesn&apos;t exist; an uploaded logo takes precedence.
        </Typography>
        {slug && (
          <Flex gap={2} alignItems="center">
            {selected ? <Icon icon={selected} /> : null}
            <Typography variant="pi" textColor={selected ? 'neutral800' : 'danger600'}>
              {selected ? selected.title : `No Simple Icon with the slug "${slug}"`}
            </Typography>
          </Flex>
        )}
        <Flex wrap="wrap" gap={1}>
          {results.map((icon) => (
            <Box
              key={icon.slug}
              as="button"
              type="button"
              title={`${icon.title} (${icon.slug})`}
              aria-label={icon.title}
              aria-pressed={icon.slug === slug}
              onClick={() => select(icon.slug)}
              padding={2}
              hasRadius
              borderColor={icon.slug === slug ? 'primary600' : 'neutral200'}
              background={icon.slug === slug ? 'primary100' : 'neutral0'}
              style={{ cursor: 'pointer' }}
            >
              <Icon icon={icon} />
            </Box>
          ))}
        </Flex>
        <Field.Error />
      </Flex>
    </Field.Root>
  );
});

export default SimpleIconInput;

import { wrapSeed } from './_helpers';

const makeStrapi = (storedValue: unknown = undefined) => {
  const store = {
    get: jest.fn().mockResolvedValue(storedValue),
    set: jest.fn().mockResolvedValue(undefined),
  };
  return {
    store: jest.fn().mockReturnValue(store),
    log: { error: jest.fn() },
    __store: store,
  } as any;
};

describe('wrapSeed', () => {
  it('runs the seed function', async () => {
    const strapi = makeStrapi();
    const fn = jest.fn().mockResolvedValue(undefined);

    await wrapSeed(fn, 'example')(strapi);

    expect(fn).toHaveBeenCalledWith(strapi);
  });

  it('skips the seed when runOnce is set and already marked complete', async () => {
    const strapi = makeStrapi(true);
    const fn = jest.fn().mockResolvedValue(undefined);

    await wrapSeed(fn, 'example', { runOnce: true })(strapi);

    expect(fn).not.toHaveBeenCalled();
  });

  it('marks the seed complete after a successful run when runOnce is set', async () => {
    const strapi = makeStrapi(false);
    const fn = jest.fn().mockResolvedValue(undefined);

    await wrapSeed(fn, 'example', { runOnce: true })(strapi);

    expect(strapi.__store.set).toHaveBeenCalledWith({ key: 'completed_example', value: true });
  });

  it('does not mark the seed complete when runOnce is not set', async () => {
    const strapi = makeStrapi();
    const fn = jest.fn().mockResolvedValue(undefined);

    await wrapSeed(fn, 'example')(strapi);

    expect(strapi.__store.set).not.toHaveBeenCalled();
  });

  it('logs and swallows a seed failure instead of throwing', async () => {
    const strapi = makeStrapi();
    const fn = jest.fn().mockRejectedValue(new Error('boom'));

    await expect(wrapSeed(fn, 'example')(strapi)).resolves.toBeUndefined();
    expect(strapi.log.error).toHaveBeenCalledWith(expect.stringContaining('boom'));
  });

  it('does not mark runOnce complete when the seed fails', async () => {
    const strapi = makeStrapi(false);
    const fn = jest.fn().mockRejectedValue(new Error('boom'));

    await wrapSeed(fn, 'example', { runOnce: true })(strapi);

    expect(strapi.__store.set).not.toHaveBeenCalled();
  });
});

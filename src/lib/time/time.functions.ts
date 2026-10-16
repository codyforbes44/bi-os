import { createServerFn } from '@tanstack/react-start';

// Public on purpose: returns only the current time, used to correct a wrong device clock.
export const getServerTime = createServerFn({ method: 'GET' }).handler(async () => ({ now: Date.now() }));

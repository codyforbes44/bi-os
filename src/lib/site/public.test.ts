import { describe, expect, it } from 'vitest';
import { BOOKME_URL, CONTACT, PARENT, SUPPORT_EMAIL, SYSTEM_EMAIL, orgJsonLd } from './public';

describe('official company details', () => {
  it('uses the official parent identity and website', () => {
    expect(PARENT.name).toBe('Ʒʙɪ');
    expect(PARENT.alternateName).toBe('3BI');
    expect(PARENT.url).toBe('https://3bi.io');
  });
  it('uses the official call number and dial link', () => {
    expect(CONTACT.phone).toBe('580-217-8444');
    expect(CONTACT.tel).toBe('tel:+15802178444');
  });
  it('uses the official SMS link', () => {
    expect(CONTACT.sms).toBe('sms:+15802178444');
  });
  it('keeps support and system addresses distinct', () => {
    expect(SUPPORT_EMAIL).toBe('support@3bi.io');
    expect(SYSTEM_EMAIL).toBe('x@3bi.io');
  });
  it('uses the canonical BookMe production domain', () => {
    expect(BOOKME_URL).toBe('https://bookme.bet');
  });
  it('covers Durant and its official service area', () => {
    expect(CONTACT.location).toBe('Durant, OK');
    expect(CONTACT.serviceArea).toBe('Bryan County & Texoma region');
  });
  it('publishes official support details in organization data', () => {
    const [org] = JSON.parse(orgJsonLd());
    expect(org.email).toBe('support@3bi.io');
    expect(org.telephone).toBe('+15802178444');
    expect(org.address.addressLocality).toBe('Durant');
    expect(org.areaServed).toEqual(['Durant, OK', 'Bryan County', 'Texoma region']);
  });
});
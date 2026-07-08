import { revenueCatService, REVENUECAT_OFFERINGS } from '../src/services/revenueCatService';

describe('RevenueCatService', () => {
  it('should have correct offering identifiers', () => {
    expect(REVENUECAT_OFFERINGS.basic).toBe('com.qempire.fundingpilot.basic_monthly');
    expect(REVENUECAT_OFFERINGS.pro).toBe('com.qempire.fundingpilot.pro_monthly');
    expect(REVENUECAT_OFFERINGS.elite).toBe('com.qempire.fundingpilot.elite_monthly');
  });

  it('should initialize without error', async () => {
    await expect(revenueCatService.initialize()).resolves.not.toThrow();
  });

  it('should return offerings', async () => {
    const offerings = await revenueCatService.getOfferings();
    expect(offerings).toHaveLength(6);
    expect(offerings[0].identifier).toBe('basic_monthly');
    expect(offerings[1].identifier).toBe('pro_monthly');
    expect(offerings[2].identifier).toBe('elite_monthly');
  });

  it('should have correct pricing', async () => {
    const offerings = await revenueCatService.getOfferings();
    const basic = offerings.find(o => o.identifier === 'basic_monthly');
    expect(basic?.product.price).toBe(9.99);
    
    const pro = offerings.find(o => o.identifier === 'pro_monthly');
    expect(pro?.product.price).toBe(29.99);
    
    const elite = offerings.find(o => o.identifier === 'elite_monthly');
    expect(elite?.product.price).toBe(99.99);
  });

  it('should have annual discounts', async () => {
    const offerings = await revenueCatService.getOfferings();
    const basicAnnual = offerings.find(o => o.identifier === 'basic_annual');
    expect(basicAnnual?.product.description).toContain('Save 20%');
    
    const proAnnual = offerings.find(o => o.identifier === 'pro_annual');
    expect(proAnnual?.product.description).toContain('Save 25%');
    
    const eliteAnnual = offerings.find(o => o.identifier === 'elite_annual');
    expect(eliteAnnual?.product.description).toContain('Save 30%');
  });

  it('should simulate purchase', async () => {
    const result = await revenueCatService.purchasePackage('pro_monthly');
    expect(result).toBe(true);
  });

  it('should restore purchases', async () => {
    const result = await revenueCatService.restorePurchases();
    expect(result).toBe(true);
  });

  it('should get customer info', async () => {
    const info = await revenueCatService.getCustomerInfo();
    expect(info).toHaveProperty('entitlements');
  });

  it('should sync purchases', async () => {
    await expect(revenueCatService.syncPurchases()).resolves.not.toThrow();
  });
});

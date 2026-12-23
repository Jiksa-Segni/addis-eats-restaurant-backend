import { StoreService } from './store.service';

describe('StoreService', () => {
  const store = new StoreService();

  it('charges the area fee below the free-delivery threshold', () => {
    expect(store.areaFee('bole', 1500)).toBe(60);
  });

  it('offers free delivery at the threshold', () => {
    expect(store.areaFee('bole', 2000)).toBe(0);
  });

  it('returns zero for an unknown area', () => {
    expect(store.areaFee('unknown', 500)).toBe(0);
  });
});

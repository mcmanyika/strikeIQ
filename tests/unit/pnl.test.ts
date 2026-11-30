import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateLongOptionPnL } from "../../src/lib/options/pnl";

describe("calculateLongOptionPnL", () => {
  it("computes long CALL payoff at expiration", () => {
    // Stock 110, strike 100, premium 3, 1 contract
    const result = calculateLongOptionPnL({
      type: "CALL",
      strike: 100,
      premium: 3,
      contracts: 1,
      stockPrice: 110,
    });
    assert.equal(result.totalPremiumPaid, 300);
    assert.equal(result.breakEven, 103);
    assert.equal(result.profitAtExpiration, 700);
    assert.equal(result.maxLoss, 300);
  });

  it("computes long PUT payoff at expiration", () => {
    const result = calculateLongOptionPnL({
      type: "PUT",
      strike: 100,
      premium: 4,
      contracts: 2,
      stockPrice: 90,
    });
    assert.equal(result.totalPremiumPaid, 800);
    assert.equal(result.breakEven, 96);
    assert.equal(result.profitAtExpiration, 1200);
  });

  it("caps long CALL loss at premium when OTM", () => {
    const result = calculateLongOptionPnL({
      type: "CALL",
      strike: 100,
      premium: 2.5,
      contracts: 1,
      stockPrice: 95,
    });
    assert.equal(result.profitAtExpiration, -250);
    assert.equal(result.maxLoss, 250);
  });
});

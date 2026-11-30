import type { LearnTopic } from "@/types";

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: "what-are-calls",
    title: "What are CALL options?",
    summary: "A CALL gives you the right to buy a stock at a set price before expiration.",
    level: "beginner",
    content: [
      "A CALL option is a contract that gives you the right — not the obligation — to buy 100 shares of a stock at a strike price before the option expires.",
      "You pay a premium for that right. If the stock rises above your break-even, the CALL can become profitable. If it does not, you can lose the entire premium.",
      "CALL setups on StrikeIQ highlight conditions where buying pressure looks constructive. They are decision-support only — not orders to trade.",
    ],
  },
  {
    id: "what-are-puts",
    title: "What are PUT options?",
    summary: "A PUT gives you the right to sell a stock at a set price before expiration.",
    level: "beginner",
    content: [
      "A PUT option gives you the right to sell 100 shares at the strike price before expiration.",
      "Traders often buy PUTs when they believe a stock may fall, or to help hedge shares they already own.",
      "Like CALLs, PUTs can expire worthless. You can lose the full premium you paid.",
    ],
  },
  {
    id: "strike-price",
    title: "What is a strike price?",
    summary: "The strike is the fixed price where the option can be exercised.",
    level: "beginner",
    content: [
      "The strike price is the agreed price for buying (CALL) or selling (PUT) the shares if you exercise the option.",
      "In-the-money means the option already has intrinsic value. Out-of-the-money means it does not — yet.",
    ],
  },
  {
    id: "premium",
    title: "What is an option premium?",
    summary: "Premium is the price you pay to own the option contract.",
    level: "beginner",
    content: [
      "The premium is what you pay (or receive) for the option. For buyers, this is the maximum you can lose if you hold to expiration and the option expires worthless.",
      "Premiums change as the stock moves, time passes, and expected volatility changes.",
    ],
  },
  {
    id: "expiration",
    title: "What is expiration?",
    summary: "Expiration is the date the option contract stops trading.",
    level: "beginner",
    content: [
      "Every option has an expiration date. After that date, the contract is gone.",
      "Your intended holding period and the contract’s expiration are related but not the same. You might plan to exit days before expiration.",
    ],
  },
  {
    id: "time-decay",
    title: "What is time decay?",
    summary: "Options often lose value as expiration approaches if other factors stay the same.",
    level: "beginner",
    content: [
      "Time decay (theta) means option premiums tend to get cheaper as time passes, all else equal.",
      "This is why a stock can move in your expected direction and a long option can still lose money — especially if the move is small or slow.",
    ],
  },
  {
    id: "implied-volatility",
    title: "What is implied volatility?",
    summary: "IV reflects how large a future move the market is pricing in.",
    level: "intermediate",
    content: [
      "Implied volatility is embedded in option prices. Higher IV usually means higher premiums.",
      "After big events, IV can drop quickly (volatility crush), which can hurt option buyers even if the stock moves a little.",
    ],
  },
  {
    id: "break-even",
    title: "What is a break-even price?",
    summary: "Break-even is where your long option neither makes nor loses money at expiration.",
    level: "beginner",
    content: [
      "For a long CALL: break-even ≈ strike + premium paid.",
      "For a long PUT: break-even ≈ strike − premium paid.",
      "Before expiration, the option’s market value can differ from the expiration payoff.",
    ],
  },
  {
    id: "lose-with-direction",
    title: "How can an option lose money even when the stock moves your way?",
    summary: "Time decay, volatility changes, and spreads can overwhelm a small move.",
    level: "beginner",
    content: [
      "A stock can rise, but not enough to cover the premium and fees on a CALL.",
      "Implied volatility can fall after news, reducing premium.",
      "Wide bid/ask spreads and early exits can also reduce results versus the textbook payoff chart.",
    ],
  },
  {
    id: "robinhood-chains",
    title: "How to use Robinhood options chains",
    summary: "A practical walkthrough of reading a chain before you trade elsewhere.",
    level: "beginner",
    content: [
      "Open the stock, tap Options, and choose CALL or PUT.",
      "Compare expiration dates, strike prices, bid/ask, and volume/open interest.",
      "StrikeIQ helps you shortlist ideas — you still place trades in your brokerage if you choose to trade.",
    ],
  },
  {
    id: "trading-risk",
    title: "Understanding trading risk",
    summary: "Options can expire worthless. Never risk money you cannot afford to lose.",
    level: "beginner",
    content: [
      "Buying options limits loss to the premium (plus fees), but that loss can be 100% of what you paid.",
      "StrikeIQ is decision support, not a broker and not financial advice.",
      "WAIT is a valid outcome. Not every session needs a trade.",
    ],
  },
];

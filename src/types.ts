/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Trade {
  id: string;
  broker: string;
  stock_name: string;
  stock_code: string;
  trade_type: 'buy' | 'sell';
  quantity: number;
  price: number;
  total_amount: number;
  fee: number;
  trade_date: string;
  memo: string;
  created_at?: string;
}

export interface Dividend {
  id: string;
  broker: string;
  stock_name: string;
  dividend_amount: number;
  tax_amount: number;
  net_amount: number;
  dividend_date: string;
  memo: string;
  created_at?: string;
}

export interface InvestmentDiary {
  id: string;
  diary_date: string;
  content: string;
  created_at?: string;
}

export interface InvestmentPrincipal {
  id: string;
  bank_name: string;
  amount: number;
  description: string;
  investment_broker: string;
  investment_amount: number;
  principal_date: string;
  created_at?: string;
}

export interface Holding {
  broker: string;
  stock_name: string;
  stock_code: string;
  quantity: number;
  total_cost: number;
  realized_pl: number;
  avg_price: number;
}

import { JSONFilePreset } from "lowdb/node";
import type { DBSchema } from "./types";
import path from "path";

const defaultData: DBSchema = {
  users: [],
  kycDocuments: [],
  loanApplications: [],
  loans: [],
  loanRepayments: [],
  investmentProducts: [],
  investments: [],
  savingsAccounts: [],
  savingsTransactions: [],
  transactions: [],
  creditScores: [],
  businesses: [],
  notifications: [],
  fundingSources: [],
};

let dbInstance: any = null;

export async function getJsonDb() {
  if (!dbInstance) {
    dbInstance = await JSONFilePreset<DBSchema>(path.join(process.cwd(), "db.json"), defaultData);
    if (!dbInstance.data.fundingSources) {
      dbInstance.data.fundingSources = [];
      await dbInstance.write();
    }
  }
  return dbInstance;
}

export function generateId(collection: any[]): number {
  return collection.length > 0 ? Math.max(...collection.map((i) => i.id)) + 1 : 1;
}

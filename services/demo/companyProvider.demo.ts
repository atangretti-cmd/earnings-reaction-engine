import type { CompanyProvider, CompanyMeta } from "../providers.types";
import { generateDemoDataset } from "./demoDataset";

export class DemoCompanyProvider implements CompanyProvider {
  async getCompanies(): Promise<CompanyMeta[]> {
    return generateDemoDataset().companies;
  }
}

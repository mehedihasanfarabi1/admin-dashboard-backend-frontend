import React, { lazy, Suspense } from "react";
import { generateCrudRoutes } from "../../utils/routeGenerator";

const Loader = () => (
  <div style={{ textAlign: "center", marginTop: "50px" }}>
    <div className="spinner-border text-primary" role="status"></div>
  </div>
);

const lazyComponent = (importFunc) => lazy(importFunc);
const withSuspense = (Component) => <Suspense fallback={<Loader />}><Component /></Suspense>;

// Company modules lazy import
const CompanyList = lazyComponent(() => import("../../modules/company/companyInfo/CompanyList"));
const CompanyForm = lazyComponent(() => import("../../modules/company/companyInfo/CompanyForm"));

const BusinessTypeList = lazyComponent(() => import("../../modules/company/businessType/BusinessTypeList"));
const BusinessTypeForm = lazyComponent(() => import("../../modules/company/businessType/BusinessTypeForm"));

const FactoryList = lazyComponent(() => import("../../modules/company/factory/FactoryList"));
const FactoryForm = lazyComponent(() => import("../../modules/company/factory/FactoryForm"));

export const ownerCompanyRoutes = [
  // Companies
  ...generateCrudRoutes(
    "companies",
    {
      List: () => withSuspense(CompanyList),
      Create: () => withSuspense(CompanyForm),
      Edit: () => withSuspense(CompanyForm),
    },
    {
      listPerm: "company_view",
      createPerm: "company_create",
      editPerm: "company_edit",
    }
  ),

  // Business Types
  ...generateCrudRoutes(
    "business-types",
    {
      List: () => withSuspense(BusinessTypeList),
      Create: () => withSuspense(BusinessTypeForm),
      Edit: () => withSuspense(BusinessTypeForm),
    },
    {
      listPerm: "business_type_view",
      createPerm: "business_type_create",
      editPerm: "business_type_edit",
    }
  ),

  // Factories
  ...generateCrudRoutes(
    "factories",
    {
      List: () => withSuspense(FactoryList),
      Create: () => withSuspense(FactoryForm),
      Edit: () => withSuspense(FactoryForm),
    },
    {
      listPerm: "factory_view",
      createPerm: "factory_create",
      editPerm: "factory_edit",
    }
  ),
];

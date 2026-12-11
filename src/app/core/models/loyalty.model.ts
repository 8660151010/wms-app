export type CustomerStatus = 'Active' | 'Inactive';
export type LoyaltyProgramStatus = 'Active' | 'Inactive';

export interface CustomerFields {
  userId: number | null;
  firstName: string;
  lastName: string;
  email: string | null;
  mobile: string | null;
  dateOfBirth: string | null;
  membershipNumber: string;
  membershipTierId: number | null;
  status: CustomerStatus;
}

export interface Customer extends CustomerFields {
  id: number;
  registrationDate: string;
  createdDate: string;
  updatedDate: string | null;
}

export type CreateCustomerRequest = CustomerFields;
export type UpdateCustomerRequest = CustomerFields & { id: number };

export interface CreatedResource {
  id: number;
}

export interface LoyaltyProgramFields {
  name: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  earningPointsPerCurrencyUnit: number;
  minimumTransactionAmount: number;
  minimumRedemptionPoints: number;
  maximumRedemptionPoints: number | null;
  pointsExpiryDays: number;
  status: LoyaltyProgramStatus;
}

export interface LoyaltyProgram extends LoyaltyProgramFields {
  id: number;
  createdDate: string;
  updatedDate: string | null;
}

export type CreateLoyaltyProgramRequest = LoyaltyProgramFields;
export type UpdateLoyaltyProgramRequest = LoyaltyProgramFields & { id: number };

export interface WmsErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  data: null;
  traceId: string;
  errors: Record<string, string[]> | null;
}

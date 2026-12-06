import { handleRequestRegistrationPin } from "../../server/routes/auth";
import { runExpressHandler, SENSITIVE_LIMITS } from "./_shared/express-shim";

// Native v2 function, same transport rationale as auth-register.ts.
export default async (req: Request): Promise<Response> => {
  return runExpressHandler(handleRequestRegistrationPin, req, SENSITIVE_LIMITS);
};

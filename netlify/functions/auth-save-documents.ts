import { handleSavePdfQrCode } from "../../server/routes/auth";
import { runExpressHandler, SENSITIVE_LIMITS } from "./_shared/express-shim";

export default async (req: Request): Promise<Response> => {
  return runExpressHandler(handleSavePdfQrCode, req, SENSITIVE_LIMITS);
}

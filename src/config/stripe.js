import Stripe from "stripe";
import { env } from "../config/env.js";

const stripe = env.stripeSecretKey
  ? new Stripe(env.stripeSecretKey, {
      apiVersion: "2024-11-20.acacia",
    })
  : null;

export default stripe;

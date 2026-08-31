const axios = require('axios');

/**
 * Campay integration (Cameroon Mobile Money / Orange Money).
 * Docs: https://documentation.campay.net
 *
 * Design principle: we NEVER mark a payment successful just because the
 * frontend says "done", and we NEVER fully trust the raw webhook body
 * either — every webhook triggers a fresh server-to-server status lookup
 * against Campay's own /transaction/status endpoint before the database is
 * touched (see api/payments/webhook.js). This makes it impossible to fake
 * a payment by POSTing a forged webhook payload.
 *
 * Swapping providers later: everything outside this file talks to payments
 * only through invoiceService/paymentController using generic fields
 * (amount, phone, externalReference) — replacing Campay with another
 * gateway means rewriting only this one file.
 */

const BASE_URL = process.env.CAMPAY_BASE_URL || 'https://www.campay.net/api';

let cachedToken = null;
let cachedTokenExpiry = 0;

async function getAccessToken() {
  const now = Date.now();
  if (cachedToken && now < cachedTokenExpiry) return cachedToken;

  const { data } = await axios.post(`${BASE_URL}/token/`, {
    username: process.env.CAMPAY_USERNAME,
    password: process.env.CAMPAY_PASSWORD,
  });

  cachedToken = data.token;
  cachedTokenExpiry = now + 50 * 60 * 1000; // Campay tokens are short-lived; refresh a bit early.
  return cachedToken;
}

/**
 * Initiates a Mobile Money "collect" request (pushes a USSD/App prompt to
 * the payer's phone to approve).
 */
async function initiateCollection({ amount, phone, externalReference, description }) {
  const token = await getAccessToken();
  const { data } = await axios.post(
    `${BASE_URL}/collect/`,
    {
      amount: String(Math.round(amount)),
      currency: 'XAF',
      from: phone,
      description,
      external_reference: externalReference,
    },
    { headers: { Authorization: `Token ${token}` } }
  );
  return { campayReference: data.reference, raw: data };
}

/**
 * Server-to-server status check — the ONLY source of truth for whether a
 * payment actually succeeded. Called from the webhook handler and can also
 * be polled from the frontend "waiting for confirmation" screen.
 */
async function checkTransactionStatus(campayReference) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${BASE_URL}/transaction/status/${campayReference}/`, {
    headers: { Authorization: `Token ${token}` },
  });
  return {
    status: (data.status || '').toUpperCase(), // PENDING | SUCCESSFUL | FAILED
    amount: Number(data.amount),
    reference: data.reference,
    externalReference: data.external_reference,
    operator: data.operator,
    phone: data.operator_reference || data.phone,
    raw: data,
  };
}

module.exports = { initiateCollection, checkTransactionStatus };

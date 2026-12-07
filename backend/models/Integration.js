const mongoose = require("mongoose");
const { VENDORS } = require("../integrations/vendors");

const IntegrationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vendor: {
      type: String,
      enum: VENDORS,
      required: true,
    },
    auth_type: {
      type: String,
      enum: ["api_key", "oauth"],
      required: true,
    },
    // AES-256-GCM encrypted JSON blob (see utils/encryption.js) — shape varies
    // per vendor (e.g. { apiKey } vs { accessToken, refreshToken, expiresAt }).
    // Never store vendor credentials in plaintext.
    credentials_encrypted: {
      type: String,
      required: true,
    },
    external_site_id: {
      type: String,
    },
    status: {
      type: String,
      enum: ["active", "error", "revoked"],
      default: "active",
    },
    last_synced_at: {
      type: Date,
    },
    last_error: {
      type: String,
    },
  },
  { timestamps: true }
);

IntegrationSchema.index({ user_id: 1, vendor: 1, external_site_id: 1 });

module.exports = mongoose.model("Integration", IntegrationSchema);

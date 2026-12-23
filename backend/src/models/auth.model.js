import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Reusable encrypted identity schema
const encryptedFieldSchema = new mongoose.Schema(
  {
    encryptedData: {
      type: String,
      required: true,
    },
    iv: {
      type: String,
      required: true,
    },
    authTag: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const authSchema = new mongoose.Schema(
  {
    // Personal information
    userName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{10}$/, "Phone number must contain exactly 10 digits"],
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },

    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },

    profilePicture: {
      type: String,
      default: "",
    },

    // Encrypted identity information
    aadhaarNumber: {
      type: encryptedFieldSchema,
      required: true,
      select: false,
    },

    panNumber: {
      type: encryptedFieldSchema,
      required: true,
      select: false,
    },

    // Address information
    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pinCode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, "PIN code must contain exactly 6 digits"],
    },

    // Employment information
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    joiningDate: {
      type: Date,
      required: true,
    },

    specialization: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "doctor";
      },
    },

    // Authentication information
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "doctor", "receptionist", "accountant"],
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    mustChangePassword: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// Hash password only when it changes
authSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored password
authSchema.methods.comparedPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const Auth = mongoose.model("Auth", authSchema);

export default Auth;

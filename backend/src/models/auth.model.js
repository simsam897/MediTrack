import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const authSchema = new mongoose.Schema(
  {
   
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
      trim: true,
    },

    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },

    profilePicture: {
      type: String,
      default: "",
    },

    // Identity information (encrypted)
    aadhaarNumber: {
      type: {
        encryptedData: String,
        iv: String,
        authTag: String,
      },
      select: false,
      default: undefined,
    },

    panNumber: {
      type: {
        encryptedData: String,
        iv: String,
        authTag: String,
      },
      select: false,
      default: undefined,
    },

    address: {
      type: String,
      trim: true,
    },

    city: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      trim: true,
    },

    pinCode: {
      type: String,
      trim: true,
    },

    // Employment information
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    specialization: {
      type: String,
      trim: true,
    },

    // Authentication information
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "doctor", "receptionist", "accountant"],
      default: "receptionist",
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

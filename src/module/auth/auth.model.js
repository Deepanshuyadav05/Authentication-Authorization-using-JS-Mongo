import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        minLength: 3,
        maxLength: 20,
        trim: true,
        required: [true, "Please provide a name"],
    },
    email:{
        type: String,
        required: [true, "Please provide an email"],
        unique: true,
    },
    password:{
        type: String,
        required: [true, "Please provide a password"],
        minLength: 3,
        // maxLength: 20,
        select: false,

    },
    role:{
        type: String,
        enum: ["seller", "admin", "customer"],
        default: "customer",
    },
    isVerified:{
        type: Boolean,
        default: false,  //default false mean even if we didn't pass this while creating the user, then nothing will happen we can pass it later on
    },
    avatar:{
      type: String,
      default: false   //default false mean even if we didn't pass this while creating the user, then nothing will happen we can pass it later on
    },
    verificationToken:{
        type: String,
        select: false,
    },
    //advance (if u create the VTE then u have to handel it in email verification service and resend the token if the token is expired
    /*verificationTokenExpires:{
        type: Date,
        select: false,
    },*/
    refreshToken:{
        type: String,
        select: false,
    },
    resetPasswordToken:{
        type: String,
        select: false,
    },
    resetPasswordTokenExpires:{
        type: Date,
        select: false,
    }
}, {timestamps: true});

//compare password while logging-in
userSchema.methods.comparePassword = async function(clearTextPassword){
    return await bcrypt.compare(clearTextPassword, this.password);
}

//Our pre middleware/hook will run on the **save** activity
userSchema.pre("save", async function () {
    //check if the password is changed or not
    if (!this.isModified("password")) return ;
    //now encrypt the password here
    this.password = await bcrypt.hash(this.password, 12);
    //in this hash it take 2 argument, 1st is password, and 2nd is kind of rounds of how many times the hashing algo runs

})

export default mongoose.model("User", userSchema);  //in DB it will go in small case 'user'
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name:{
    type:String,

  },
  email:{
    type:String,
  },
  password:{
    type:String,
    default:String,
  },
  type:{
    type:String,
  },
  phone:{
    type:String,
  },
  location:{
    type:String,
  },
  bio:{
    type:String,
  },
  profile:{
    type:String,
  },
  headline:{
    type:String,
  },
  rate:{
    type:String,
  },
  skill:{
    type:String,
  },
  credit:{
    type:Number,
  },
  status:{
    type:String,
    default:true
  },
  createdAt:{
    type:Date,
    default:Date.now
  }
  
})

export const userModel = mongoose.model("users", userSchema);



// PROJECT MODEL

const projectSchema = new mongoose.Schema({
  client:{
    type:String
  },
  
  title:{
   type:String
  },

  desc:{
    type:String
  },

  budget:{
    type:String
  },

  time:{
    type:String
  },

  status:{
    type:Boolean,
    default:false
  },
   createdAt:{
    type:Date,
    default:Date.now
  }


})

export const projectModel = mongoose.model("projects",projectSchema)
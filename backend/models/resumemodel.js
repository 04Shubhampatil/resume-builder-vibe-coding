import mongoose, { Schema } from "mongoose";

const resumeSchema = new Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    title:{
        type:String,
        required:true,
        trim:true
    },

    personalInfo:{
        name:{ type:String, trim:true, default:"" },
        email:{ type:String, lowercase:true, trim:true, default:"" },
        phone:{ type:String, trim:true, default:"" },
        address:{ type:String, trim:true, default:"" },
        linkedin:{ type:String, trim:true },
        github:{ type:String, trim:true }
    },

    summary:{
        type:String,
        trim:true
    },

    experience:[{
        company:{ type:String, trim:true, default:"" },
        position:{ type:String, trim:true, default:"" },
        location:{ type:String, trim:true, default:"" },
        startDate:{ type:Date },
        endDate:{ type:Date },
        current:{ type:Boolean, default:false },
        description:{ type:String, default:"" }
    }],

    education:[{
        school:{ type:String, trim:true, default:"" },
        degree:{ type:String, trim:true, default:"" },
        location:{ type:String, trim:true, default:"" },
        startDate:{ type:Date },
        endDate:{ type:Date }
    }],

    skills:[{
        type:String,
        trim:true
    }]

},{ timestamps:true });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;

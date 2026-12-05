import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
const Report = sequelize.define("Report", {
 id:{type:DataTypes.UUID,defaultValue:DataTypes.UUIDV4,primaryKey:true},
 reporterId:{type:DataTypes.UUID,allowNull:false}, reportedUserId:{type:DataTypes.UUID,allowNull:false},
 reason:{type:DataTypes.STRING(60),allowNull:false}, description:{type:DataTypes.TEXT,allowNull:false},
 status:{type:DataTypes.ENUM("PENDING","UNDER_REVIEW","RESOLVED","DISMISSED"),allowNull:false,defaultValue:"PENDING"},
 adminComment:{type:DataTypes.TEXT,allowNull:true}, reviewedBy:{type:DataTypes.UUID,allowNull:true}
},{tableName:"Reports",timestamps:true,indexes:[{fields:["reporterId"]},{fields:["reportedUserId"]},{fields:["status"]}]});
export default Report;

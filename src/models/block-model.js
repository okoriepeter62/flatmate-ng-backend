import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
const Block = sequelize.define("Block",{id:{type:DataTypes.UUID,defaultValue:DataTypes.UUIDV4,primaryKey:true},blockerId:{type:DataTypes.UUID,allowNull:false},blockedUserId:{type:DataTypes.UUID,allowNull:false}},{tableName:"Blocks",timestamps:true,updatedAt:false,indexes:[{unique:true,fields:["blockerId","blockedUserId"]}]});
export default Block;

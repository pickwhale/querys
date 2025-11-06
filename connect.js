import { MongoClient } from "mongodb";

const uri = "mongodb://dbadmin:MongoDB03@192.168.11.119:27017/";

const client = new MongoClient(uri);
const db = client.db("LanMin_CmpWrld");
export default db;

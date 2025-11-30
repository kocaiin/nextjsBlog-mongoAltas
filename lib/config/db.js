import mongoose from "mongoose"


export const ConnectDB = async () => {
    await mongoose.connect("mongodb+srv://zhangtianhao:mikey1234@cluster0.jrppxmt.mongodb.net/blog?appName=Cluster0")
    console.log("DB connected")
}
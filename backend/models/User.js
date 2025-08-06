
const mongoose = require("mongoose");
const Counter = require('./Counter')
const userSchema = new mongoose.Schema({
    userId: { type: Number, unique: true }, 
    name: String,
    email: { type: String, unique: true, required: true },
     password: String,
    phone: { type: String, unique: true, required: true },
    address: Array,
    pincode: String
})

userSchema.pre('save', async function (next) {
    if (this.isNew) {
        const counter = await Counter.findOneAndUpdate(
            { id: 'userId' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        this.userId = counter.seq;
    }
    next();
});
module.exports = mongoose.model('User', userSchema);
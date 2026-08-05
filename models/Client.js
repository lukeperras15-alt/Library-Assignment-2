const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
    username: { type: String, required: true },
    IDBooksBorrowed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book'}]
});

module.exports = mongoose.model('Client', clientSchema);
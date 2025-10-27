const mongoose = require('mongoose');

const FastagTransactionSchema = new mongoose.Schema({
    task_id: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskAllocation', required: true },
    amount: { type: Number, required: true },
    toll_location: { type: String, required: true },
    toll_type: { type: String, enum: ['National Highway', 'State Highway', 'City', 'Bridge', 'Other'] },
    transaction_status: { type: String, enum: ['Success', 'Failed', 'Pending'], default: 'Success' },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FastagTransaction', FastagTransactionSchema);
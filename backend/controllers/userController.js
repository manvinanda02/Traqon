const User = require('../models/User');

exports.updateUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;
    const { u_status } = req.body;
    const user = await User.findByIdAndUpdate(
      userId,
      { u_status },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Status updated', u_status: user.u_status });
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
};
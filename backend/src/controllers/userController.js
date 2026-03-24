const bcrypt = require('bcryptjs');
const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get current user profile
// @route   GET /api/users/profile
const getProfile = async (req, res, next) => {
  try {
    const isLandlord = req.user.role === 'landlord' || req.user.role === 'owner';

    const { data: user, error } = await supabase
      .from('users')
      .select('user_id, name, email, contact_no, city, street, created_at')
      .eq('user_id', req.user.user_id)
      .single();

    if (error || !user) {
      throw new ApiError('User not found', 404);
    }

    // Get role-specific data
    let roleData = {};
    if (isLandlord) {
      const { data: landlord } = await supabase
        .from('landlords')
        .select('city, street')
        .eq('landlord_id', req.user.user_id)
        .single();
      roleData = {
        ...landlord,
        city: landlord?.city ?? user.city,
        street: landlord?.street ?? user.street,
        user_type: 'landlord'
      };
    } else {
      const { data: tenant } = await supabase
        .from('tenants')
        .select('occupation, move_in_date')
        .eq('tenant_id', req.user.user_id)
        .single();
      roleData = {
        ...tenant,
        city: user.city,
        street: user.street,
        user_type: 'tenant'
      };
    }

    res.json({
      success: true,
      data: { ...user, ...roleData }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, contact_no, city, street, occupation, move_in_date } = req.body;
    const isLandlord = req.user.role === 'landlord' || req.user.role === 'owner';

    // Update base user fields
    const userUpdate = {};
    if (name !== undefined) userUpdate.name = name;
    if (contact_no !== undefined) userUpdate.contact_no = contact_no;
    if (city !== undefined) userUpdate.city = city;
    if (street !== undefined) userUpdate.street = street;

    if (Object.keys(userUpdate).length > 0) {
      const { error } = await supabase
        .from('users')
        .update(userUpdate)
        .eq('user_id', req.user.user_id);

      if (error) throw new ApiError('Error updating profile: ' + error.message, 500);
    }

    // Update role-specific fields
    if (isLandlord) {
      const landlordUpdate = {};
      if (city !== undefined) landlordUpdate.city = city;
      if (street !== undefined) landlordUpdate.street = street;

      if (Object.keys(landlordUpdate).length > 0) {
        await supabase.from('landlords').update(landlordUpdate).eq('landlord_id', req.user.user_id);
      }
    } else {
      const tenantUpdate = {};
      if (occupation !== undefined) tenantUpdate.occupation = occupation;
      if (move_in_date !== undefined) tenantUpdate.move_in_date = move_in_date;

      if (Object.keys(tenantUpdate).length > 0) {
        await supabase.from('tenants').update(tenantUpdate).eq('tenant_id', req.user.user_id);
      }
    }

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/users/password
const updatePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      throw new ApiError('Current password and new password are required', 400);
    }

    if (new_password.length < 6) {
      throw new ApiError('New password must be at least 6 characters', 400);
    }

    const { data: user } = await supabase
      .from('users')
      .select('user_id, password')
      .eq('user_id', req.user.user_id)
      .single();

    if (!user) throw new ApiError('User not found', 404);

    const isMatch = await bcrypt.compare(current_password, user.password);
    if (!isMatch) throw new ApiError('Current password is incorrect', 401);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);

    await supabase.from('users').update({ password: hashedPassword }).eq('user_id', req.user.user_id);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get roommate candidates (tenants except current user)
// @route   GET /api/users/roommates
const getRoommateCandidates = async (req, res, next) => {
  try {
    const { data: candidates, error } = await supabase
      .from('tenants')
      .select(`
        tenant_id,
        occupation,
        move_in_date,
        users:tenant_id ( user_id, name, email, contact_no, city, street )
      `)
      .neq('tenant_id', req.user.user_id)
      .order('tenant_id', { ascending: true });

    if (error) throw new ApiError('Error fetching roommate candidates: ' + error.message, 500);

    const mapped = (candidates || []).map((item) => ({
      user_id: item.users?.user_id,
      name: item.users?.name,
      email: item.users?.email,
      contact_no: item.users?.contact_no,
      city: item.users?.city,
      street: item.users?.street,
      occupation: item.occupation,
      move_in_date: item.move_in_date,
    }));

    res.json({ success: true, count: mapped.length, data: mapped });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, updatePassword, getRoommateCandidates };

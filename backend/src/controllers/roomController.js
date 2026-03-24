const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get all rooms (with optional filters)
// @route   GET /api/rooms
const getAllRooms = async (req, res, next) => {
  try {
    const { min_price, max_price, search, landlord_id } = req.query;

    let query = supabase
      .from('rooms')
      .select(`
        *,
        landlords (
          landlord_id,
          city,
          street,
          users:landlord_id ( user_id, name, email, contact_no )
        )
      `)
      .order('room_id', { ascending: true });

    if (min_price) query = query.gte('rent_amount', parseFloat(min_price));
    if (max_price) query = query.lte('rent_amount', parseFloat(max_price));
    if (landlord_id) query = query.eq('landlord_id', parseInt(landlord_id));
    if (search) query = query.ilike('room_number', `%${search}%`);

    const { data: rooms, error } = await query;

    if (error) throw new ApiError('Error fetching rooms: ' + error.message, 500);

    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:id
const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: room, error } = await supabase
      .from('rooms')
      .select(`
        *,
        landlords (
          landlord_id,
          city,
          street,
          users:landlord_id ( user_id, name, email, contact_no )
        )
      `)
      .eq('room_id', id)
      .single();

    if (error || !room) throw new ApiError('Room not found', 404);

    // Get tenants assigned to this room
    const { data: tenantAssignments } = await supabase
      .from('tenant_room_assignments')
      .select(`
        tenants (
          tenant_id,
          occupation,
          move_in_date,
          users:tenant_id ( user_id, name, email, contact_no )
        )
      `)
      .eq('room_id', id);

    room.tenants = tenantAssignments || [];

    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new room (landlord only)
// @route   POST /api/rooms
const createRoom = async (req, res, next) => {
  try {
    const { room_number, rent_amount } = req.body;

    if (!room_number || !rent_amount) {
      throw new ApiError('room_number and rent_amount are required', 400);
    }

    const { data: room, error } = await supabase
      .from('rooms')
      .insert([{
        room_number,
        rent_amount: parseFloat(rent_amount),
        landlord_id: req.user.user_id
      }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating room: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Room created successfully', data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { room_number, rent_amount } = req.body;

    // Verify room belongs to this landlord
    const { data: existing } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', id)
      .single();

    if (!existing) throw new ApiError('Room not found', 404);
    if (existing.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const updateData = {};
    if (room_number !== undefined) updateData.room_number = room_number;
    if (rent_amount !== undefined) updateData.rent_amount = parseFloat(rent_amount);

    const { data: room, error } = await supabase
      .from('rooms')
      .update(updateData)
      .eq('room_id', id)
      .select()
      .single();

    if (error) throw new ApiError('Error updating room: ' + error.message, 500);

    res.json({ success: true, message: 'Room updated successfully', data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: existing } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', id)
      .single();

    if (!existing) throw new ApiError('Room not found', 404);
    if (existing.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const { error } = await supabase.from('rooms').delete().eq('room_id', id);
    if (error) throw new ApiError('Error deleting room: ' + error.message, 500);

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get rooms by landlord (my listings)
// @route   GET /api/rooms/my-listings
const getMyListings = async (req, res, next) => {
  try {
    const { data: rooms, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('landlord_id', req.user.user_id)
      .order('room_id', { ascending: true });

    if (error) throw new ApiError('Error fetching listings: ' + error.message, 500);

    if (!rooms || rooms.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    const roomIds = rooms.map((r) => r.room_id);
    const { data: assignments, error: assignmentError } = await supabase
      .from('tenant_room_assignments')
      .select('tenant_id, room_id')
      .in('room_id', roomIds);

    if (assignmentError) throw new ApiError('Error fetching listing assignments: ' + assignmentError.message, 500);

    const tenantIds = [...new Set((assignments || []).map((a) => a.tenant_id))];

    let tenantProfiles = [];
    let users = [];

    if (tenantIds.length > 0) {
      const [{ data: tenantData, error: tenantError }, { data: userData, error: userError }] = await Promise.all([
        supabase
          .from('tenants')
          .select('tenant_id, occupation, move_in_date')
          .in('tenant_id', tenantIds),
        supabase
          .from('users')
          .select('user_id, name, email, contact_no')
          .in('user_id', tenantIds)
      ]);

      if (tenantError) throw new ApiError('Error fetching tenants: ' + tenantError.message, 500);
      if (userError) throw new ApiError('Error fetching users: ' + userError.message, 500);

      tenantProfiles = tenantData || [];
      users = userData || [];
    }

    const tenantById = new Map(tenantProfiles.map((t) => [t.tenant_id, t]));
    const userById = new Map(users.map((u) => [u.user_id, u]));

    const data = rooms.map((room) => {
      const roomAssignments = (assignments || [])
        .filter((a) => a.room_id === room.room_id)
        .map((a) => ({
          tenant_id: a.tenant_id,
          room_id: a.room_id,
          tenants: {
            ...(tenantById.get(a.tenant_id) || {}),
            users: userById.get(a.tenant_id) || null
          }
        }));

      return {
        ...room,
        tenant_room_assignments: roomAssignments
      };
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom, getMyListings };

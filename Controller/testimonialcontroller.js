import { testimonialModel } from '../Module/module.js';

// GET all approved testimonials
export const getAllTestimonials = async (req, res) => {
  try {
    const testimonials = await testimonialModel.find({ isApproved: true }).sort({ createdAt: -1 });
    res.json({ code: 200, success: true, message: "Testimonials fetched", result: testimonials, error: false });
  } catch (error) {
    res.json({ code: 500, success: false, message: "Server Error", result: [], error: true });
  }
};

// POST - Add new testimonial
export const addTestimonial = async (req, res) => {
  try {
    const { name, role, rating, review } = req.body;
    if (!name || !rating || !review) {
      return res.json({ code: 400, success: false, message: "Name, rating aur review required hain", result: "", error: true });
    }
    const colors = ['e65100', '6a1b9a', '0ea5e9', '10b981', 'f59e0b'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${color}&color=fff&bold=true&size=80`;

    const newTestimonial = new testimonialModel({
      name, role: role || '', rating: parseInt(rating), review, avatar, isApproved: true
    });
    const saved = await newTestimonial.save();
    res.json({ code: 200, success: true, message: "Aapka review submit ho gaya! Shukriya 🙏", result: saved, error: false });
  } catch (error) {
    res.json({ code: 500, success: false, message: "Server Error", result: "", error: true });
  }
};

// DELETE testimonial (admin)
export const deleteTestimonial = async (req, res) => {
  try {
    await testimonialModel.findByIdAndDelete(req.params.id);
    res.json({ code: 200, success: true, message: "Deleted successfully", result: "", error: false });
  } catch (error) {
    res.json({ code: 500, success: false, message: "Server Error", result: "", error: true });
  }
};

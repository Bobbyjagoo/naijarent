// backend/controllers/cotenantController.js

import { pool } from '../server.js'; // assuming you're using raw SQL with pool

export const registerCotenant = async (req, res) => {
  try {
    const {
      fullName,
      gender,
      age,
      phone,
      email,
      occupation,
      location,
      minBudget,
      maxBudget,
      accommodationType,
      shareRoom,
      preferredGender,
      smoking,
      drinking,
      pets,
      sleepSchedule,
      livingStyle,
      hobbies,
      notes,
    } = req.body;

    const query = `
      INSERT INTO cotenant_profiles (
        full_name, gender, age, phone, email, occupation,
        preferred_location, min_budget, max_budget, accommodation_type,
        share_room, preferred_roommate_gender,
        smoking_preference, drinking_preference, pets_preference,
        sleep_schedule, living_style, hobbies, special_notes
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    `;

    await pool.query(query, [
      fullName,
      gender,
      age,
      phone,
      email,
      occupation,
      location,
      minBudget,
      maxBudget,
      accommodationType,
      shareRoom === 'yes', // boolean true/false
      preferredGender,
      smoking,
      drinking,
      pets,
      sleepSchedule,
      livingStyle,
      hobbies,
      notes
    ]);

    res.status(201).json({ message: 'Profile submitted successfully!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const matchCotenant = async (req, res) => {
    try {
      const {
        location,
        minBudget,
        maxBudget,
        preferredGender,
        smoking,
        drinking,
        pets,
        sleepSchedule,
        livingStyle
      } = req.body;
  
      // Fetch all other cotenant profiles
      const result = await pool.query('SELECT * FROM cotenant_profiles');
  
      const candidates = result.rows;
  
      // Function to calculate compatibility score
      const calculateScore = (candidate) => {
        let score = 0;
        let total = 0;
  
        if (candidate.preferred_location === location) score += 20;
        total += 20;
  
        if (
          parseInt(candidate.min_budget) <= parseInt(maxBudget) &&
          parseInt(candidate.max_budget) >= parseInt(minBudget)
        ) {
          score += 20;
        }
        total += 20;
  
        if (
          preferredGender === 'any' || 
          candidate.gender === preferredGender ||
          (preferredGender === 'same' && candidate.gender === candidate.preferred_roommate_gender)
        ) {
          score += 15;
        }
        total += 15;
  
        if (candidate.smoking_preference === smoking) score += 10;
        total += 10;
  
        if (candidate.drinking_preference === drinking) score += 10;
        total += 10;
  
        if (candidate.pets_preference === pets) score += 10;
        total += 10;
  
        if (candidate.sleep_schedule === sleepSchedule) score += 7.5;
        total += 7.5;
  
        if (candidate.living_style === livingStyle) score += 7.5;
        total += 7.5;
  
        return Math.round((score / total) * 100);
      };
  
      // Map candidates with their score
      const matches = candidates.map(candidate => ({
        profile: candidate,
        compatibility: calculateScore(candidate)
      }));
  
      // Sort matches by compatibility descending
      matches.sort((a, b) => b.compatibility - a.compatibility);
  
      res.status(200).json({ matches });
    } catch (error) {
      console.error('Matching Error:', error);
      res.status(500).json({ message: 'Server error while matching' });
    }
  };
  

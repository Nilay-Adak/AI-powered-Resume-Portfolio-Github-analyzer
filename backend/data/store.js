/**
 * ==========================================================================
 * CODEFOLIO AI - BACKEND IN-MEMORY & PERSISTENT DATA STORE
 * Clean dynamic data store - starts empty for real registered users.
 * ==========================================================================
 */

class DataStore {
  constructor() {
    // Dynamic users list (starts empty)
    this.users = [];

    // Dynamic user analyses state (starts empty)
    this.userAnalyses = {};
  }

  getUserByEmail(email) {
    if (!email) return null;
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  getUserById(id) {
    if (!id) return null;
    return this.users.find(u => u.id === id);
  }

  addUser(user) {
    this.users.push(user);
    this.userAnalyses[user.id] = {
      hasAnalyzed: false,
      resume: null,
      github: null,
      coding: null,
      portfolio: null,
      activities: [],
      metrics: {
        atsScore: 0,
        githubScore: 0,
        codingScore: 0,
        careerReadiness: 0
      },
      skillsRadar: {
        frontend: 0,
        backend: 0,
        database: 0,
        cloud: 0,
        devops: 0,
        systemDesign: 0,
        testing: 0,
        dsa: 0
      }
    };
    return user;
  }

  getUserState(userId) {
    if (!userId) userId = 'guest_user';
    if (!this.userAnalyses[userId]) {
      this.userAnalyses[userId] = {
        hasAnalyzed: false,
        resume: null,
        github: null,
        coding: null,
        portfolio: null,
        activities: [],
        metrics: {
          atsScore: 0,
          githubScore: 0,
          codingScore: 0,
          careerReadiness: 0
        },
        skillsRadar: {
          frontend: 0,
          backend: 0,
          database: 0,
          cloud: 0,
          devops: 0,
          systemDesign: 0,
          testing: 0,
          dsa: 0
        }
      };
    }
    return this.userAnalyses[userId];
  }

  updateUserState(userId, updates) {
    const state = this.getUserState(userId);
    Object.assign(state, updates);
    return state;
  }

  addActivity(userId, activity) {
    const state = this.getUserState(userId);
    const entry = {
      id: 'act_' + Date.now(),
      timestamp: 'Just now',
      ...activity
    };
    if (!Array.isArray(state.activities)) state.activities = [];
    state.activities.unshift(entry);
    state.recentActivities = state.activities;
    // Keep last 15 activities
    if (state.activities.length > 15) state.activities.pop();
  }
}

module.exports = new DataStore();

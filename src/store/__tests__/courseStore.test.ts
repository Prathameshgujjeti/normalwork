import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { useCourseStore } from '../courseStore';

// Mock the storage and API layer so unit tests don't hit the network
jest.mock('../../services/api/axiosClient', () => ({
  axiosInstance: {
    get: jest.fn()
  }
}));

jest.mock('../../services/storage/mmkvStore', () => ({
  mmkvStorage: {
    get: jest.fn(() => Promise.resolve(null)),
    set: jest.fn(() => Promise.resolve(true)),
  }
}));

describe('CourseStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    useCourseStore.setState({
      courses: [
        {
          id: '1', title: 'React', description: 'desc', category: 'Web', price: 10,
          thumbnail: 'img1', instructor: { id: 'inst1', name: 'John', email: 'j@j.com', avatar: 'ava' },
          duration: '10h', rating: 4.5, studentsCount: 10, lessonsCount: 5
        },
        {
          id: '2', title: 'Angular', description: 'desc', category: 'Web', price: 10,
          thumbnail: 'img2', instructor: { id: 'inst2', name: 'Jane', email: 'j2@j.com', avatar: 'ava' },
          duration: '10h', rating: 4.8, studentsCount: 10, lessonsCount: 5
        },
        {
          id: '3', title: 'Design', description: 'desc', category: 'Design', price: 10,
          thumbnail: 'img3', instructor: { id: 'inst3', name: 'Bob', email: 'b@b.com', avatar: 'ava' },
          duration: '10h', rating: 4.2, studentsCount: 10, lessonsCount: 5
        }
      ],
      bookmarks: [],
      enrolled: [],
      recommendations: []
    });
  });

  it('generates recommendations based on highest rating when no bookmarks exist', () => {
    const store = useCourseStore.getState();
    store.generateRecommendations();
    
    const newStore = useCourseStore.getState();
    // Highest rating first (Angular rating 4.8)
    expect(newStore.recommendations[0].title).toBe('Angular');
    expect(newStore.recommendations[1].title).toBe('React');
  });

  it('scores categories and instructors higher if they match bookmarks', () => {
    useCourseStore.setState({ bookmarks: ['1'] }); // Bookmark React (Web / inst1)
    
    const store = useCourseStore.getState();
    store.generateRecommendations();
    
    const newStore = useCourseStore.getState();
    // Angular (Web) should score higher than Design because it shares the 'Web' category with the bookmarked React course.
    expect(newStore.recommendations[0].title).toBe('Angular');
  });
});

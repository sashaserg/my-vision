import { describe, it, expect } from 'vitest';
import { calculateScaledDimensions } from './imageProcessing';

describe('imageProcessing', () => {
  describe('calculateScaledDimensions', () => {
    it('should return original dimensions when image is smaller than max', () => {
      const result = calculateScaledDimensions(1000, 800, 3000);
      
      expect(result.width).toBe(1000);
      expect(result.height).toBe(800);
      expect(result.scale).toBe(1);
    });

    it('should return original dimensions when image equals max', () => {
      const result = calculateScaledDimensions(3000, 2000, 3000);
      
      expect(result.width).toBe(3000);
      expect(result.height).toBe(2000);
      expect(result.scale).toBe(1);
    });

    it('should scale down wide image when width exceeds max', () => {
      const result = calculateScaledDimensions(6000, 2000, 3000);
      
      expect(result.width).toBe(3000);
      expect(result.height).toBe(1000);
      expect(result.scale).toBe(0.5);
    });

    it('should scale down tall image when height exceeds max', () => {
      const result = calculateScaledDimensions(2000, 6000, 3000);
      
      expect(result.width).toBe(1000);
      expect(result.height).toBe(3000);
      expect(result.scale).toBe(0.5);
    });

    it('should scale down square image when both dimensions exceed max', () => {
      const result = calculateScaledDimensions(6000, 6000, 3000);
      
      expect(result.width).toBe(3000);
      expect(result.height).toBe(3000);
      expect(result.scale).toBe(0.5);
    });

    it('should use limiting dimension for non-square images exceeding max', () => {
      // 5000x4000 image - width is the limiting factor
      const result = calculateScaledDimensions(5000, 4000, 3000);
      
      // Scale = 3000/5000 = 0.6
      expect(result.scale).toBe(0.6);
      expect(result.width).toBe(3000);
      expect(result.height).toBe(2400);
    });

    it('should handle very large images correctly', () => {
      const result = calculateScaledDimensions(10000, 8000, 3000);
      
      // Scale = 3000/10000 = 0.3
      expect(result.scale).toBe(0.3);
      expect(result.width).toBe(3000);
      expect(result.height).toBe(2400);
    });

    it('should maintain aspect ratio', () => {
      const originalWidth = 4000;
      const originalHeight = 3000;
      const result = calculateScaledDimensions(originalWidth, originalHeight, 2000);
      
      const originalRatio = originalWidth / originalHeight;
      const scaledRatio = result.width / result.height;
      
      expect(scaledRatio).toBeCloseTo(originalRatio, 5);
    });

    it('should use default maxSize of 3000 when not provided', () => {
      const result = calculateScaledDimensions(6000, 3000);
      
      expect(result.width).toBe(3000);
      expect(result.height).toBe(1500);
      expect(result.scale).toBe(0.5);
    });

    it('should round dimensions to whole numbers', () => {
      // 4500 / 3 = 1500, 2700 / 3 = 900 (clean division)
      const result1 = calculateScaledDimensions(4500, 2700, 1500);
      expect(result1.width).toBe(1500);
      expect(result1.height).toBe(900);

      // Test with values that would produce decimals
      // 5000 * 0.6 = 3000, 3333 * 0.6 = 1999.8 → should round to 2000
      const result2 = calculateScaledDimensions(5000, 3333, 3000);
      expect(Number.isInteger(result2.width)).toBe(true);
      expect(Number.isInteger(result2.height)).toBe(true);
    });
  });
});

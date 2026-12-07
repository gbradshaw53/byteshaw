/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SlideElement {
  id: string;
  type: 'text' | 'shape' | 'image' | 'video' | 'audio';
  text?: string;
  bullets?: string[];
  paragraphs?: { 
    text: string; 
    isBullet: boolean;
    bulletType?: 'disc' | 'decimal';
    runs?: { 
      text: string; 
      color?: string; 
      fontSize?: number; 
      bold?: boolean; 
      italic?: boolean;
      fontFamily?: string;
      url?: string;
    }[];
    spaceBeforePt?: number;
  }[];
  shapeType?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  borderColor?: string;
  textColor?: string;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  isBulletPoint?: boolean;
  fontStyle?: 'normal' | 'italic';
  fontWeight?: 'normal' | 'bold';
  fontFamily?: string;
  imageUrl?: string;
  mediaUrl?: string;
  isTitle?: boolean;
}

export type WebsiteSlideLayout = 'title' | 'bullets' | 'image-left' | 'image-right' | 'image-full' | 'quote' | 'section';

export interface WebsiteSlideContent {
  layout: WebsiteSlideLayout;
  heading?: string;
  subheading?: string;
  bullets?: string[];
  bodyText?: string;
  caption?: string;
  imageUrl?: string;
}

export interface PowerPointSlide {
  id: string;
  title: string;
  bullets: string[];
  notes?: string;
  theme?: 'modern' | 'minimal' | 'serif' | 'dark' | 'warm';
  images?: string[];
  links?: { text: string; url: string }[];
  transitionType?: 'fade' | 'slide' | 'zoom' | 'flip';
  bulletAnimation?: 'fade' | 'slide' | 'zoom' | 'pop';
  imagePosition?: 'split-right' | 'split-left' | 'background' | 'top-right' | 'bottom-right';
  imageOpacity?: number;
  textAlignment?: 'left' | 'center';
  titleSize?: 'normal' | 'large' | 'huge';
  elements?: SlideElement[];
  backgroundColor?: string;
  aspectRatio?: number;
  website?: WebsiteSlideContent;
}

export interface PowerPointData {
  title: string;
  slides: PowerPointSlide[];
  displayMode?: 'original' | 'website';
  websiteThemeId?: string;
}

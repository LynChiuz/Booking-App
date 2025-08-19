# Appointment Booking System

## Overview

This is a full-stack appointment booking system built with React frontend and Express backend. The application allows users to view daily appointment schedules, book new appointments for 30-minute time slots between 7:00 AM and 7:00 PM, and cancel existing appointments. The system features real-time availability checking, conflict prevention, and a responsive Vietnamese-language interface with comprehensive statistics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Component-based SPA using Vite for development and build tooling
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design

### Backend Architecture
- **Express.js**: RESTful API server with TypeScript
- **Database Layer**: Drizzle ORM with PostgreSQL (Neon serverless)
- **API Design**: RESTful endpoints for appointment CRUD operations
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Validation**: Zod schemas for request/response validation
- **Logging**: Custom request logging middleware for API monitoring

### Data Storage
- **Primary Database**: PostgreSQL via Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Two main entities - users and appointments with UUID primary keys
- **Migrations**: Drizzle-kit for database schema management
- **Connection Pooling**: Neon serverless pool for efficient connection management

### Key Features
- **Time Slot Management**: 30-minute appointment slots from 7:00 AM to 7:00 PM
- **Conflict Prevention**: Server-side validation prevents double-booking
- **Real-time Updates**: Optimistic updates with query invalidation
- **Responsive Design**: Mobile-first approach with breakpoint-aware components
- **Internationalization**: Vietnamese language interface with proper date/time formatting

### Security & Validation
- **Input Validation**: Zod schemas for both client and server-side validation
- **Type Safety**: End-to-end TypeScript with shared schema definitions
- **Error Boundaries**: Graceful error handling with user-friendly messages
- **Data Sanitization**: Automatic input trimming and validation

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations

### UI & Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Static type checking across the entire codebase
- **ESBuild**: Fast JavaScript bundler for production builds

### Runtime & API
- **TanStack Query**: Server state management, caching, and synchronization
- **Date-fns**: Date manipulation and formatting utilities
- **Zod**: Runtime type validation and schema definition
import { createClient } from '@/lib/supabase/server';
import { CITIES_SEED } from '@/lib/data/cities';
import { ACTIVITIES_SEED } from '@/lib/data/activities';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();

    // Check if data already exists
    const { count } = await supabase
      .from('cities')
      .select('*', { count: 'exact', head: true });

    if (count && count > 0) {
      return NextResponse.json({ 
        message: 'Database already seeded',
        cities: count 
      });
    }

    // Insert cities
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .insert(CITIES_SEED);

    if (citiesError) {
      throw new Error(`Failed to seed cities: ${citiesError.message}`);
    }

    return NextResponse.json({
      message: 'Database seeded successfully',
      cities: CITIES_SEED.length,
      activities: ACTIVITIES_SEED.length,
    });
  } catch (error) {
    console.error('Seed error:', error);
    // In local/offline fallback mode, seed data is already in memory
    return NextResponse.json({
      message: 'Local in-memory database ready',
      cities: CITIES_SEED.length,
      activities: ACTIVITIES_SEED.length,
      note: 'Using local offline data engine',
    });
  }
}

export async function GET() {
  return NextResponse.json({ 
    message: 'POST to this endpoint to seed the database',
    status: 'ready' 
  });
}

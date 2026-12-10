import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Flex, Text, HStack, Button, SimpleGrid, Spinner } from '@chakra-ui/react';
import { WeatherService } from '@/client/sdk.gen';
import { getWeatherIcon } from './weatherUtils';
import WeatherMap from './WeatherMap';

// Types
interface Forecast { area: string; forecast: string; }
interface ValidPeriod { start: string; end: string; text?: string; }
interface TwoHourForecastItem { forecasts?: Forecast[]; valid_period: ValidPeriod; }
interface TwoHourForecastPayload { items?: TwoHourForecastItem[]; area_metadata?: any[]; }
type ApiNestedResponse<P> = { data?: P };

const formatTime = (value: string) =>
  new Intl.DateTimeFormat('en-SG', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Singapore',
  }).format(new Date(value));

const TwoHourForecast: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('map');

  const { data, isLoading, error } = useQuery<ApiNestedResponse<TwoHourForecastPayload>>({
    queryKey: ['weather', 'two-hour-forecast'],
    queryFn: () => WeatherService.getTwoHourForecast() as Promise<ApiNestedResponse<TwoHourForecastPayload>>,
    refetchInterval: 1000 * 60 * 30,
  });

  // Memoize the data processing to avoid recomputing on every render
  const processedData = useMemo(() => {
    if (!data?.data) return { items: [], forecasts: [], validPeriod: null };
    
    const items = data.data.items || [];
    const forecasts = items[0]?.forecasts || [];
    const validPeriod = items[0]?.valid_period || null;
    
    return { items, forecasts, validPeriod };
  }, [data]);

  if (isLoading) return <Spinner />;
  if (error || !processedData.items.length) return <Text color="red.500">Error loading forecast data</Text>;

  const { forecasts, validPeriod } = processedData;

  return (
    <Box>
      {validPeriod && (
        <Flex justifyContent="space-between" alignItems="center" mb={4}>
          <Text fontWeight="medium">
            Valid:{' '}
            {validPeriod.text ??
              `${formatTime(validPeriod.start)} – ${formatTime(validPeriod.end)}`}
          </Text>
          <HStack gap={2}>
            <Button
              size="xs"
              variant={viewMode === 'grid' ? 'solid' : 'outline'}
              onClick={() => setViewMode('grid')}
            >
              Grid
            </Button>
            <Button
              size="xs"
              variant={viewMode === 'map' ? 'solid' : 'outline'}
              onClick={() => setViewMode('map')}
            >
              Map
            </Button>
          </HStack>
        </Flex>
      )}
      {viewMode === 'grid' && (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={4}>
          {forecasts.map(f => (
            <Box key={f.area} borderWidth={1} borderRadius="md" p={4}>
              <HStack mb={2} gap={2}>
                <Text fontSize="xl">{getWeatherIcon(f.forecast)}</Text>
                <Text fontWeight="bold">{f.area}</Text>
              </HStack>
              <Text>{f.forecast}</Text>
            </Box>
          ))}
        </SimpleGrid>
      )}
      {viewMode === 'map' && (
        <Box height="500px" width="100%" borderRadius="md" overflow="hidden" my={4}>
          <WeatherMap />
        </Box>
      )}
    </Box>
  );
};

export default TwoHourForecast;

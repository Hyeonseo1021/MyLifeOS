import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WeatherService {
  private readonly weatherApiKey = process.env.OPENWEATHER_API_KEY;

  async getWeather(lat: number, lon: number) {
    try {
      if (!this.weatherApiKey) throw new Error('OPENWEATHER_API_KEY is not set');
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&lang=kr&units=metric&appid=${this.weatherApiKey}`;
      const { data } = await axios.get(url);
      
      return {
        temp: Math.round(data.main.temp),
        condition: data.weather[0].description, 
        location: data.name,
        humidity: data.main.humidity,
        min: Math.round(data.main.temp_min),
        max: Math.round(data.main.temp_max),
      };
    } catch (error) {
      console.warn('⚠️ 날씨 API 호출 실패 (OPENWEATHER_API_KEY 미설정, 키 활성화 대기 중이거나 오류). 데모 데이터를 사용합니다.');
      
      return { 
        temp: 18, 
        condition: 'Clear', 
        location: '서울 (Demo)', 
        humidity: 40, 
        min: 10, 
        max: 20 
      };
    }
  }
}
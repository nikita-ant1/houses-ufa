import Swiper from 'swiper';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { Swiper as SwiperComponent, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

Swiper.use([Autoplay, EffectFade, Navigation, Pagination]);

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.component('Swiper', SwiperComponent);
  vueApp.component('SwiperSlide', SwiperSlide);
});

declare module 'vue' {
  interface GlobalComponents {
    Swiper: typeof SwiperComponent;
    SwiperSlide: typeof SwiperSlide;
  }
}

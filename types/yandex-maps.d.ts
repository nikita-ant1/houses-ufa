/// <reference types="yandex-maps" />

declare namespace ymaps.templateLayoutFactory {
  interface PlacemarkLayout extends ymaps.layout.templateBased.Base {
    inited?: boolean;
    isActive?: boolean;
    getData(): {
      geoObject: ymaps.Placemark;
      options: ymaps.option.Manager;
    };
  }

  interface PlacemarkLayoutConstructor extends ymaps.IClassConstructor<PlacemarkLayout> {
    superclass: ymaps.layout.templateBased.Base;
  }

  function createClass(
    template: string,
    overrides: { build(this: PlacemarkLayout): void },
  ): PlacemarkLayoutConstructor;
}

declare namespace ymaps {
  interface IMapOptions {
    searchControlProvider?: string;
  }

  interface IClustererOptions {
    clusterIconLayout?: IClusterPlacemarkOptions['iconLayout'];
    clusterIconShape?: IClusterPlacemarkOptions['iconShape'] | {
      type: 'Rectangle';
      coordinates: [[number, number], [number, number]];
    };
    clusterIconPieChartRadius?: number;
    clusterIconPieChartCoreRadius?: number;
    clusterIconPieChartStrokeWidth?: number;
  }

  namespace map {
    interface GeoObjects {
      add(child: Clusterer, index?: number): this;
    }
  }
}

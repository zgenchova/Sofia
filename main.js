import './style.css';
import {Map, View} from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ.js';
import LayerGroup from 'ol/layer/Group.js';
import TileWMS from 'ol/source/TileWMS.js';
import Graticule from 'ol/layer/Graticule.js';
import MousePosition from 'ol/control/MousePosition.js';
import {createStringXY} from 'ol/coordinate.js';
import proj4 from 'proj4';
import {register} from 'ol/proj/proj4';
import ScaleLine from 'ol/control/ScaleLine.js';



proj4.defs("EPSG:7800","+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs");
register(proj4);
proj4.defs("EPSG:7801","+proj=lcc +lat_0=42.6678756833333 +lon_0=25.5 +lat_1=42 +lat_2=43.3333333333333 +x_0=500000 +y_0=4725824.3591 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs");
register(proj4);



const view = new View ({
  center: [2818753.064383, 5261068.917506],
  zoom: 8
})

const map = new Map({
  target: 'map',
  view: view
});

//Добавяне на базови слоеве в картата
//Добавяне на Open Street Map

const osmMap = new TileLayer({
  source: new OSM(),
  visible: true,
  title:'OSM'
})

//Добавяне на Google Satellite

const GoogleSat = new TileLayer({
  source:new XYZ({
      url:'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
    }),
  visible:false,
  title:'GoogleSat'
})

//Групиране на базовите слоеве в група

const baseLayerGroup = new LayerGroup({
    layers:[osmMap, GoogleSat]
}) 
map.addLayer(baseLayerGroup);

//Добавена на слоеве от Geoserver за областта

const wmsURL = 'http://localhost:8080/geoserver/Sofia/wms'

const Sofiadistrict = new TileLayer({
  source: new TileWMS({
    url: wmsURL,
    params:{'VERSION':'1.1.0', tiled: true, "LAYERS":'Sofia:Област София'},
    serverType: 'geoserver',
  }),
   visible: true,
   title: 'Sofiadistrict'
})
map.addLayer(Sofiadistrict);

const Sofiamun = new TileLayer({
  source: new TileWMS({
    url: wmsURL,
    params:{'VERSION':'1.1.0', tiled: true, "LAYERS":'Sofia:Общини'},
    serverType: 'geoserver',
  }),
   visible: true,
   title: 'Sofiamun'
})
map.addLayer(Sofiamun);

const Sofiariver = new TileLayer({
  source: new TileWMS({
    url: wmsURL,
    params:{'VERSION':'1.1.0', tiled: true, "LAYERS":'Sofia:Реки'},
    serverType: 'geoserver',
  }),
   visible: true,
   title: 'Sofiariver'
})
map.addLayer(Sofiariver);

const Sofiasettl = new TileLayer({
  source: new TileWMS({
    url: wmsURL,
    params:{'VERSION':'1.1.0', tiled: true, "LAYERS":'Sofia:Населени места'},
    serverType: 'geoserver',
  }),
   visible: true,
   title: 'Sofiasettl'
})
map.addLayer(Sofiasettl);

const Sofiasoil = new TileLayer({
  source: new TileWMS({
    url: wmsURL,
    params:{'VERSION':'1.1.0', tiled: true, "LAYERS":'Sofia:Почви'},
    serverType: 'geoserver',
  }),
   visible: true,
   title: 'Sofiasoil'
})
map.addLayer(Sofiasoil);

const LayersGroup = new LayerGroup({
    layers:[Sofiasoil, Sofiamun, Sofiadistrict, Sofiariver, Sofiasettl, ]
}) 
map.addLayer(LayersGroup);



//Създаване на градусна мрежа
const Mygraticule = new Graticule ({
  showLabels:true,
});
map.addLayer(Mygraticule);

//Добавяне на контроли на картата
const mousePositionControl = new MousePosition({
  coordinateFormat: createStringXY(0),
  projection:'EPSG:7801'
});
map.addControl(mousePositionControl);

const scaleControl = new ScaleLine ({
  text: true, 
  minWidth:140,
  bar:true,
  steps:6,
})
map.addControl(scaleControl)

//Избор на проекция за координатите на курсора на мишката
const projectionSelect = document.getElementById('Myprojection');
projectionSelect.addEventListener('change', function(event){
  mousePositionControl.setProjection(event.target.value)
});



//Превключване на слоевете за базовите карти
const baseLayerElements = document.querySelectorAll('.sidebar > input[type=radio]');
for(let baseLayerElement of baseLayerElements){
  baseLayerElement.addEventListener('change', function(){
    let baseLayerElementValue = this.value;
    baseLayerGroup.getLayers().forEach(function(element, index, array){
      let baseLayerTitle = element.get('title');
      element.setVisible(baseLayerTitle===baseLayerElementValue);
    })
  })
}


//Включване и изключване на слоеве

const LayerElements = document.querySelectorAll('.toc > input[type=checkbox]');

LayerElements.forEach (checkbox => {
  checkbox.addEventListener('change', function() {
    const layerTitle = this.value;
    const layer = LayersGroup.getLayers().getArray().find(item =>item.get('title')===layerTitle);

    if (layer) {
      layer.setVisible(this.checked);
    }
  });
});













// Показване/скриване на слайдера при натискане върху името на слоя

const layerToggleButtons = document.querySelectorAll('.layer-toggle');

layerToggleButtons.forEach(button => {
    button.addEventListener('click', function() {
        const layerItem = this.closest('.layer-item');
       const opacityRow = layerItem.querySelector('.opacity-row');
        const isExpanded = this.getAttribute('aria-expanded') === 'true';

        opacityRow.hidden = isExpanded;
        this.setAttribute('aria-expanded', String(!isExpanded));
    });
});


// Управление на прозрачността на слоевете

const opacitySliders = document.querySelectorAll('.opacity-slider');

opacitySliders.forEach(slider => {
   slider.addEventListener('input', function() {
        const layerTitle = this.dataset.layer;
        const opacityValue = parseFloat(this.value);

        // Намираме слоя по неговото title
        const layer = LayersGroup.getLayers().getArray()
            .find(item => item.get('title') === layerTitle);

        if (layer) {
            layer.setOpacity(opacityValue);
        }
    });
});










export const CONFIG = {
  canvas: {
    width: 1280,
    height: 720,
    groundY: 580
  },
  physics: {
    gravity: 0.62,
    turkeySpeed: 6.5,
    jumpForce: -13.5,
    flutterForce: -0.35,
    dashSpeed: 12.0
  },
  gameplay: {
    lives: 3,
    initialFarmerDistance: 350,
    catchDistance: 45
  },
  stages: [
    {
      name: 'Kitchen Pantry Run',
      distance: 0,
      targetDist: 1200,
      farmerSpeed: 5.2,
      bgColor: '#2c1810'
    },
    {
      name: 'Roaster Oven Corridor',
      distance: 1200,
      targetDist: 2800,
      farmerSpeed: 6.0,
      bgColor: '#3d1c14'
    },
    {
      name: 'Farmyard Freedom Dash',
      distance: 2800,
      targetDist: 4500,
      farmerSpeed: 6.8,
      bgColor: '#1a2634'
    }
  ]
};

import React from 'react';
import './ProductSpecs.css';
import ProductHeader from './ProductHeader';

const ProductSpecs = () => {
  const specs = {
    aircraft: [
      {
        title: 'Takeoff Weight (with propellers)',
        value: '',
        details: [
          'Without Batteries: 5020±20 g',
          'With Batteries: 9740±40 g'
        ],
        note: 'The actual product weight may vary due to differences in batch materials and external factors.'
      },
      {
        title: 'Max Takeoff Weight',
        value: '15.8 kg'
      },
      {
        title: 'Dimensions',
        value: '',
        details: [
          'Unfolded: 980×760×480 mm (L×W×H) (with landing gear)',
          'Folded: 490×490×480 mm (L×W×H) (with landing gear and gimbal)'
        ],
        note: 'Maximum dimensions excluding propellers.\n\nAircraft carrying case dimensions: 779×363×528 mm (L×W×H)'
      },
      {
        title: 'Max Payload',
        value: '6 kg',
        note: 'The 6 kg payload is measured at the third gimbal connector under sea level conditions. Payload capacity decreases as altitude increases. For details, refer to the official user manual.'
      },
      {
        title: 'Propeller Size',
        value: '25 inches'
      },
      {
        title: 'Diagonal Wheelbase',
        value: '1070 mm'
      },
      {
        title: 'Max Ascent Speed',
        value: '10 m/s'
      },
      {
        title: 'Max Descent Speed',
        value: '8 m/s'
      },
      {
        title: 'Max Horizontal Speed (at sea level, no wind)',
        value: '25 m/s'
      },
      {
        title: 'Max Takeoff Altitude',
        value: '7000 m'
      },
      {
        title: 'Max Flight Time (no wind)',
        value: '59 minutes',
        note: 'Measured with the aircraft flying forward at a constant speed of 10 m/s in a windless environment at sea level, carrying only the H30T (total weight 10,670 g), and from 100% battery level until 0%. Data is for reference only. Actual experience may vary depending on the environment, usage, and firmware version.'
      },
      {
        title: 'Max Hover Time (no wind)',
        value: '53 minutes',
        note: 'Measured with the aircraft hovering in a windless environment at sea level, carrying only the H30T (total weight 10,670 g), and from 100% battery level until 0%. Data is for reference only. Actual usage time may vary depending on the environment, usage, and firmware version.'
      },
      {
        title: 'Max Flight Distance (no wind)',
        value: '49 km',
        note: 'Measured by the aircraft flying forward at a constant speed of 17 m/s in a windless environment at sea level, carrying only the H30T (total weight 10,670 g), and from 100% battery level until 0%. Actual experience may vary depending on the environment, usage, and firmware version.'
      },
      {
        title: 'Max Wind Speed Resistance',
        value: '12 m/s',
        note: 'Max wind speed resistance during takeoff and landing.'
      },
      {
        title: 'Max Yaw Angular Velocity',
        value: 'Yaw: 100°/s'
      },
      {
        title: 'Max Pitch Angle',
        value: '35°'
      },
      {
        title: 'Operating Temperature',
        value: '-20° to 50° C (-4° to 122° F) (without solar radiation)'
      }
    ],
    gnss: [
      {
        title: 'Global Navigation Satellite System (GNSS)',
        value: 'GPS + Galileo + BeiDou + GLONASS*',
        note: '* GLONASS is supported only when the RTK module is enabled.\n\nEquipped with standard airborne ADS-B In receiver and dual antennas, supporting reception up to 20 km.'
      },
      {
        title: 'Hovering Accuracy Range (with moderate or no wind)',
        value: '',
        details: [
          'Vertical:',
          '±0.1 m (with vision positioning)',
          '±0.5 m (with satellite positioning)',
          '±0.1 m (with RTK positioning)',
          '',
          'Horizontal:',
          '±0.3 m (with vision positioning)',
          '±0.5 m (with satellite positioning)',
          '±0.1 m (with RTK positioning)'
        ]
      },
      {
        title: 'RTK GNSS Accuracy',
        value: '',
        details: [
          'RTK Fix:',
          '1 cm + 1 ppm (horizontal), 1.5 cm + 1 ppm (vertical)'
        ]
      },
      {
        title: 'RTK Heading',
        value: 'Supports RTK heading with an accuracy better than 2°'
      }
    ],
    sensing: [
      {
        title: 'Sensing Type',
        value: 'Omnidirectional binocular vision system (surround view provided by full-color fisheye vision sensors)\n\nHorizontal rotating LiDAR, upper LiDAR, and downward 3D infrared range sensor\n\nSix-direction mmWave radar'
      },
      {
        title: 'Forward Vision System',
        value: '',
        details: [
          'Measurement Range: 0.4-21 m',
          'Detection Range: 0.4-200 m',
          'Field of View (FOV): 90° (horizontal), 90° (vertical)'
        ]
      },
      {
        title: 'Backward Vision System',
        value: '',
        details: [
          'Measurement Range: 0.4-21 m',
          'Detection Range: 0.4-200 m',
          'Field of View (FOV): 90° (horizontal), 90° (vertical)'
        ]
      },
      {
        title: 'Lateral Vision System',
        value: '',
        details: [
          'Measurement Range: 0.6-21 m',
          'Detection Range: 0.5-200 m',
          'Field of View (FOV): 90° (horizontal), 90° (vertical)'
        ]
      },
      {
        title: 'Rotating LiDAR',
        value: '',
        details: [
          'Standard Measurement Range: 0.5-100 m @ 100,000 lux with 10% reflectivity target',
          'Measurement Range for Power Line: 35 m @ 30° @ 10,000 lux for 21.6 mm steel-core aluminum stranded wire',
          'Field of View (FOV): 360° (horizontal), 58° (vertical)',
          'Point-Frequency: 520,000 points/second',
          'Laser Wavelength: 905 nm',
          'Eye Safety Level: Class 1 (IEC60825-1:2014), eye-safe'
        ]
      },
      {
        title: 'Upper LiDAR (3D ToF)',
        value: '0.5-25 m at night (reflectivity > 10%)',
        note: 'The FOV to the up and down is 60° and 60° to the right and left.'
      },
      {
        title: 'mmWave Radar',
        value: '',
        details: [
          'Measurement Range for Power Line:',
          '36 m for a 12mm steel-core aluminum stranded wire',
          '50 m for a 21.6mm steel-core aluminum stranded wire',
          'FOV: ± 45° (horizontal and vertical)'
        ],
        note: 'The mmWave radar function may be unavailable or restricted in some countries or regions. Refer to local laws and regulations for more information.'
      }
    ],
    fpv: [
      {
        title: 'FPV Camera Resolution',
        value: '1080p'
      },
      {
        title: 'Field of View (FOV)',
        value: '',
        details: [
          'DFOV: 150°',
          'HFOV: 139.6%',
          'VFOV: 95.3°'
        ]
      },
      {
        title: 'Frame Rate',
        value: '30fps'
      },
      {
        title: 'Night Vision',
        value: 'Starlight Grade'
      }
    ],
    battery: [
      {
        title: 'Model',
        value: 'TB100'
      },
      {
        title: 'Capacity',
        value: '20254 mAh'
      },
      {
        title: 'Standard Voltage',
        value: '48.23 V'
      },
      {
        title: 'Max Charging Voltage',
        value: '54.6 V'
      },
      {
        title: 'Cell Type',
        value: 'Li-ion 13S'
      },
      {
        title: 'Energy',
        value: '977 Wh'
      },
      {
        title: 'Weight',
        value: '4720 ± 20 g'
      },
      {
        title: 'Charging Temperature',
        value: '5° to 45° C (41° to 113° F)'
      },
      {
        title: 'Discharging Temperature',
        value: '-20° to 75° C (-4° to 167° F)'
      },
      {
        title: 'Battery Heating',
        value: '',
        details: [
          'Single Battery: Support',
          'Onboard: Support',
          'Battery Station: Support'
        ]
      },
      {
        title: 'Discharge Rate',
        value: '4C'
      },
      {
        title: 'Max Charging Power',
        value: '2C'
      },
      {
        title: 'Cycle Count',
        value: '400'
      }
    ],
    batteryStation: [
      {
        title: 'Model',
        value: 'BS100'
      },
      {
        title: 'Net Weight',
        value: '11.8 kg'
      },
      {
        title: 'Dimensions',
        value: '605×410×250 mm (L×W×H)'
      },
      {
        title: 'Supported Batteries',
        value: '',
        details: [
          'TB100 Intelligent Flight Battery',
          'TB100C Tethered Battery',
          'WB37 Battery'
        ]
      },
      {
        title: 'Operating Temperature',
        value: '-20° to 40° C (-4° to 104° F)'
      },
      {
        title: 'Input',
        value: '100-240 V (AC), 50-60 Hz, 10 A'
      },
      {
        title: 'Output',
        value: '',
        details: [
          'TB100 Battery Interface:',
          '100-110 V: Approx. 1185 W',
          '110-180 V: Approx. 1474 W',
          '180-240 V: Approx. 2184 W',
          '',
          'WB37 Battery Interface:',
          '100-240 V: Approx. 52 W',
          '',
          'USB-C:',
          '5.0 V 3.0 A, 9.0 V 3.0 A, 12.0 V 3.0 A, 15.0 V 3.0 A, 20.0 V 3.25 A'
        ]
      },
      {
        title: 'Number of Charging Channels',
        value: 'Three TB100 and two WB37 batteries'
      },
      {
        title: 'Charging Mode',
        value: '',
        details: [
          'Ready-to-Fly Mode 90%',
          'Standard Mode 100%',
          'Supports Fast Charging Mode and Silent Mode'
        ]
      },
      {
        title: 'Charging Time',
        value: '',
        details: [
          'TB100/TB100C Battery From 0% to 100%:',
          '220 V: 45 minutes (Fast Charging Mode); 110 minutes (Silent Mode)',
          '110 V: 70 minutes (Fast Charging Mode); 110 minutes (Silent Mode)'
        ],
        note: 'Charging time is measured in a test environment with a temperature of 25° C (77° F).'
      }
    ],
    remoteController: [
      {
        title: 'Product Name',
        value: 'DJI RC Plus 2 Enterprise Enhanced'
      },
      {
        title: 'Video Transmission System',
        value: 'DJI O4 Enterprise Enhanced Video Transmission System'
      },
      {
        title: 'Max Transmission Distance (unobstructed, free of interference)',
        value: '',
        details: [
          '40 km (FCC)',
          '20 km (CE/SRRC/MIC)'
        ],
        note: 'Measured in an unobstructed environment free of interference. The above data shows the farthest communication range for one-way, non-return flights under each standard. During your flight, please pay attention to RTH reminder on the DJI Pilot 2 app.'
      },
      {
        title: 'Video Transmission Operating Frequency and Transmitter Power (EIRP)',
        value: '',
        details: [
          '902-928 MHz: < 30 dBm (FCC), < 16 dBm (MIC)',
          '2.400-2.4835 GHz: < 33 dBm (FCC), < 20 dBm (CE/SRRC/MIC)',
          '5.150-5.250 GHz: < 23 dBm (FCC/CE)',
          '5.725-5.850 GHz: < 33 dBm (FCC), < 14 dBm (CE), < 30 dBm (SRRC)'
        ],
        note: 'Operating frequency allowed varies among countries and regions. Refer to local laws and regulations for more information.'
      },
      {
        title: 'Antenna',
        value: '',
        details: [
          '2.4GHz/5.8GHz Multi-Beam High-Gain Antenna: 2T4R',
          'sub2G Module: 2T2R'
        ]
      },
      {
        title: 'Enhanced Transmission',
        value: 'Supports DJI Cellular Dongle 2'
      },
      {
        title: 'Wi-Fi Protocol',
        value: 'Wi-Fi Direct, Wireless Display, IEEE 802.11 a/b/g/n/ac/ax',
        details: [
          'Supports 2×2 MIMO Wi-Fi, dual-band simultaneous (DBS) support for dual MAC',
          'Data rates up to 1774.5 Mbps (2×2 + 2×2 11ax dual-band simultaneous)'
        ]
      },
      {
        title: 'Wi-Fi Operating Frequency',
        value: '',
        details: [
          '2.4000-2.4835 GHz',
          '5.150-5.250 GHz',
          '5.725-5.850 GHz'
        ],
        note: '5.2 and 5.8GHz frequencies are prohibited in some countries. In some countries, the 5.2GHz frequency is only allowed for use in indoor. Refer to local laws and regulations for more information.'
      },
      {
        title: 'Wi-Fi Transmitter Power (EIRP)',
        value: '',
        details: [
          '2.4 GHz: < 26 dBm, < 20 dBm (CE/SRRC/MIC)',
          '5.1 GHz: < 23 dBm (FCC/CE/SRRC/MIC)',
          '5.8 GHz: < 23 dBm (FCC/SRRC), < 14 dBm (CE)'
        ]
      },
      {
        title: 'Bluetooth Protocol',
        value: 'Bluetooth 5.2'
      },
      {
        title: 'Bluetooth Operating Frequency',
        value: '2.400-2.4835 GHz'
      },
      {
        title: 'Bluetooth Transmitter Power (EIRP)',
        value: '< 10 dBm'
      },
      {
        title: 'Screen Resolution',
        value: '1920 × 1200'
      },
      {
        title: 'Screen Size',
        value: '7.02 inches'
      },
      {
        title: 'Screen Frame Rate',
        value: '60fps'
      },
      {
        title: 'Brightness',
        value: '1400 nits'
      },
      {
        title: 'Touchscreen Control',
        value: '10-Point Multi-Touch'
      },
      {
        title: 'Built-in Battery',
        value: '2S2P High Energy Density 18650 Lithium-ion Battery (6500 mAh @ 7.2 V) 46.8 Wh'
      },
      {
        title: 'External Battery',
        value: 'Optional, WB37 (4920 mAh @ 7.6 V) 37 Wh'
      },
      {
        title: 'Charging Type',
        value: 'Supports PD fast charging, with a maximum 20V/3.25A USB Type-C charger'
      },
      {
        title: 'Storage Capacity',
        value: 'RAM 8G + ROM 128G UFS + expandable storage via microSD card'
      },
      {
        title: 'Internal Battery Runtime',
        value: '3.8 hours'
      },
      {
        title: 'External Battery Runtime',
        value: '3.2 hours'
      },
      {
        title: 'Charging Time',
        value: '',
        details: [
          '2 hours for internal battery',
          '2 hours for internal plus external batteries'
        ],
        note: 'When remote controller is powered off and using a standard DJI charger.'
      },
      {
        title: 'Charging Temperature',
        value: '5° to 40° C (41° to 104° F)'
      },
      {
        title: 'Operating Temperature',
        value: '-20° to 50° C (-4° to 122° F)'
      },
      {
        title: 'Storage Temperature',
        value: '',
        details: [
          'Within one month: -30° to 45° C (-22° to 140° F)',
          'One to three months: -30° to 35° C (-22° to 113° F)',
          'Three months to one year: -30° to 30° C (-22° to 86° F)'
        ]
      },
      {
        title: 'Output Port',
        value: 'HDMI 1.4'
      },
      {
        title: 'Indicators',
        value: 'Status LED, battery level LED, connection status LED; brightness adjustable according to ambient light.'
      },
      {
        title: 'Speaker',
        value: 'Supports buzzer'
      },
      {
        title: 'Audio',
        value: 'Array MIC'
      },
      {
        title: 'Supported Aircraft Model',
        value: 'Matrice 400'
      },
      {
        title: 'Global Navigation Satellite System',
        value: 'GPS + Galileo + BeiDou'
      },
      {
        title: 'Dimensions',
        value: '268×163×94.5 mm (L×W×H)',
        note: 'Width including external antenna folded, thickness including handle and controller sticks.'
      },
      {
        title: 'Weight',
        value: '1.15 kg (without external battery)'
      },
      {
        title: 'Model',
        value: 'TKPL 2'
      },
      {
        title: 'System Version',
        value: 'Android 11'
      },
      {
        title: 'External Interfaces',
        value: 'HDMI 1.4, SD 3.0, USB-C with OTG support, max 65W PD charging, USB-A with USB 2.0 support'
      },
      {
        title: 'Accessories',
        value: 'Strap/waist support'
      }
    ],
    supportedProducts: {
      title: 'DJI Products Compatible With Matrice 400',
      categories: {
        'Gimbal Cameras': [
          'Zenmuse L3',
          'Zenmuse H30',
          'Zenmuse H30T',
          'Zenmuse L2',
          'Zenmuse P1'
        ],
        'Accessories': [
          'Zenmuse S1 (drone spotlight)',
          'Zenmuse V1 (drone speaker)',
          'Manifold 3',
          'DJI RC Plus 2 sub2G SDR Module',
          'DJI Cellular Dongle 2'
        ],
        'RTK Station': [
          'D-RTK 3 Multifunctional Station',
          'D-RTK 2 Mobile Station'
        ],
        'Ecosystem Accessories': [
          'DJI X-Port',
          'DJI E-Port V2 Development Kit',
          'DJI E-Port V2 Coaxial Cable Kit',
          'DJI SKYPORT V3 Adapter Set',
          'DJI SKYPORT V3 Coaxial Cable Kit'
        ]
      },
      note: '* Operating frequency allowed varies among countries and regions. Refer to local laws and regulations for more information.'
    }
  };

  const SpecItem = ({ spec }) => (
    <div className="spec-item">
      <dt className="spec-title">{spec.title}</dt>
      <dd className="spec-value">
        {spec.value && <span className="main-value">{spec.value}</span>}
        {spec.details && (
          <ul className="spec-details">
            {spec.details.map((detail, idx) => (
              <li key={idx}>{detail}</li>
            ))}
          </ul>
        )}
        {spec.note && <p className="spec-note">{spec.note}</p>}
      </dd>
    </div>
  );

  return (
    <div className="matrice-specs">
      {/* Header Section (extracted to component) */}
      <ProductHeader />

      {/* Main Content */}
      <div className="specs-container">
        <h2 className="specs-main-title">Specs</h2>

        {/* Aircraft Section */}
        <section className="specs-section">
          <h3 className="section-title">Aircraft</h3>
          <dl className="specs-list">
            {specs.aircraft.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* GNSS Section */}
        <section className="specs-section">
          <h3 className="section-title">GNSS and Positioning</h3>
          <dl className="specs-list">
            {specs.gnss.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* Sensing Section */}
        <section className="specs-section">
          <h3 className="section-title">Sensing</h3>
          <dl className="specs-list">
            {specs.sensing.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* FPV Camera Section */}
        <section className="specs-section">
          <h3 className="section-title">FPV Camera</h3>
          <dl className="specs-list">
            {specs.fpv.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* Battery Section */}
        <section className="specs-section">
          <h3 className="section-title">Battery</h3>
          <dl className="specs-list">
            {specs.battery.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* Battery Station Section */}
        <section className="specs-section">
          <h3 className="section-title">Intelligent Battery Station</h3>
          <dl className="specs-list">
            {specs.batteryStation.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* Remote Controller Section */}
        <section className="specs-section">
          <h3 className="section-title">DJI RC Plus 2 Enterprise Enhanced</h3>
          <dl className="specs-list">
            {specs.remoteController.map((spec, idx) => (
              <SpecItem key={idx} spec={spec} />
            ))}
          </dl>
        </section>

        {/* Supported Products Section */}
        <section className="specs-section">
          <h3 className="section-title">Supported Products</h3>
          <div className="spec-item" style={{ backgroundColor: '#f0f0f0' }}>
            <dt className="spec-title">{specs.supportedProducts.title}</dt>
            <dd className="spec-value">
              <div style={{ marginTop: '8px' }}>
                {Object.entries(specs.supportedProducts.categories).map(([category, items], idx) => (
                  <div key={idx} style={{ marginBottom: '12px' }}>
                    <strong style={{ color: '#1a1a1a', display: 'block', marginBottom: '6px' }}>
                      {category}:
                    </strong>
                    <ul className="spec-details" style={{ marginLeft: '16px' }}>
                      {items.map((item, itemIdx) => (
                        <li key={itemIdx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {specs.supportedProducts.note && (
                <p className="spec-note" style={{ marginTop: '12px', color: '#d97706' }}>
                  {specs.supportedProducts.note}
                </p>
              )}
            </dd>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductSpecs;

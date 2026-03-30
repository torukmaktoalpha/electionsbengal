import { useState, useMemo } from 'react'
import { bengalData } from './data'
import type { SeatData } from './data'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts')
  const [marginRange, setMarginRange] = useState('All Margins')

  // List of unique districts for filtering
  const districts = useMemo(() => {
    return ['All Districts', ...Array.from(new Set(bengalData.map((d) => d.District))).sort()]
  }, [])

  // Summary statistics
  const stats = useMemo(() => {
    const totalSeats = bengalData.length
    const tmcSeats = bengalData.filter((d) => d.Party === 'All India Trinamool Congress').length
    const bjpSeats = bengalData.filter((d) => d.Party === 'Bharatiya Janta Party').length
    const others = totalSeats - tmcSeats - bjpSeats
    
    return {
      totalSeats,
      tmcSeats,
      bjpSeats,
      others
    }
  }, [])

  // Filtered data based on search, district, and margin
  const filteredData = useMemo<SeatData[]>(() => {
    return bengalData.filter((item) => {
      const matchesSearch = 
        item['AC Name'].toLowerCase().includes(searchTerm.toLowerCase()) ||
        item['Winning Candidate'].toLowerCase().includes(searchTerm.toLowerCase()) ||
        item['District'].toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesDistrict = 
        selectedDistrict === 'All Districts' || item.District === selectedDistrict

      const margin = parseInt(item.Margin.replace(/,/g, ''))
      let matchesMargin = true
      if (marginRange === '< 5k') matchesMargin = margin < 5000
      else if (marginRange === '5k - 20k') matchesMargin = margin >= 5000 && margin <= 20000
      else if (marginRange === '20k - 50k') matchesMargin = margin > 20000 && margin <= 50000
      else if (marginRange === '> 50k') matchesMargin = margin > 50000
      
      return matchesSearch && matchesDistrict && matchesMargin
    })
  }, [searchTerm, selectedDistrict, marginRange])

  const getPartyColor = (party: string) => {
    if (party === 'All India Trinamool Congress') return '#10b981'
    if (party === 'Bharatiya Janta Party') return '#f97316'
    return '#64748b'
  }

  const formatNumber = (num: string) => {
    return parseInt(num.replace(/,/g, '')).toLocaleString('en-IN')
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Bengal Election Dashboard</h1>
        <p>Comprehensive constituency-wise analysis of election results</p>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Seats</div>
          <div className="stat-value">{stats.totalSeats}</div>
          <div className="stat-subvalue">2021 Assembly Elections</div>
        </div>
        <div className="stat-card" style={{borderColor: '#10b981'}}>
          <div className="stat-label">AITC</div>
          <div className="stat-value" style={{color: '#10b981'}}>{stats.tmcSeats}</div>
          <div className="stat-subvalue">Majority Lead</div>
        </div>
        <div className="stat-card" style={{borderColor: '#f97316'}}>
          <div className="stat-label">BJP</div>
          <div className="stat-value" style={{color: '#f97316'}}>{stats.bjpSeats}</div>
          <div className="stat-subvalue">Main Opposition</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Others</div>
          <div className="stat-value">{stats.others}</div>
          <div className="stat-subvalue">ISF, Independent & Co.</div>
        </div>
      </section>

      <div className="controls">
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search by constituency, candidate, or district..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
        >
          {districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          value={marginRange}
          onChange={(e) => setMarginRange(e.target.value)}
        >
          <option value="All Margins">All Margins</option>
          <option value="< 5k">&lt; 5k (Close Call)</option>
          <option value="5k - 20k">5k - 20k (Safe)</option>
          <option value="20k - 50k">20k - 50k (Strong)</option>
          <option value="> 50k">&gt; 50k (Landslide)</option>
        </select>
      </div>

      <div className="seat-grid">
        {filteredData.map((seat, index) => (
          <div key={seat['AC No.']} className="seat-card" style={{animationDelay: `${(index % 20) * 0.05}s`}}>
            <div 
              className="party-indicator" 
              style={{backgroundColor: getPartyColor(seat.Party)}}
            ></div>
            <div className="seat-content">
              <header className="seat-header">
                <div className="seat-title">
                  <span className="seat-name">{seat['AC Name']}</span>
                  <span className="seat-no">No. {seat['AC No.']}</span>
                </div>
                <div className="seat-type">{seat.Type}</div>
              </header>

              <div className="winner-info">
                <div className="data-label">Winner</div>
                <div className="winner-name">{seat['Winning Candidate']}</div>
                <div className="party-name" style={{color: getPartyColor(seat.Party)}}>
                  <div 
                    style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: getPartyColor(seat.Party)}}
                  ></div>
                  {seat.Party}
                </div>
              </div>

              <div className="data-grid">
                <div className="data-item">
                  <span className="data-label">District</span>
                  <span className="data-value">{seat.District}</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Poll %</span>
                  <span className="data-value">{seat['Poll%']}</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Total Votes</span>
                  <span className="data-value">{formatNumber(seat['Total Votes'])}</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Total Electors</span>
                  <span className="data-value">{formatNumber(seat['Total Electors'])}</span>
                </div>
              </div>

              <div className="margin-pill" style={{
                background: `${getPartyColor(seat.Party)}1a`,
                color: getPartyColor(seat.Party),
                border: `1px solid ${getPartyColor(seat.Party)}4d`
              }}>
                Margin: {formatNumber(seat.Margin)} ({seat['Margin %']})
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App

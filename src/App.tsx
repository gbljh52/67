import { useEffect, useRef, useState } from "react";
import "./style.css"

const defaultSettings = {
  fromNum: 5,
  toNum: 10,
  countArr: 3,
  priceCreateParking: 100,
  tarifParking: 40,
  parkingArenda: 20,
  queueWaiting: 10,
  queueLenght: 5,
  timeInteralInFastMode: 1,
  timeInteralInNormalMode: 3,
  timeLenghtFastMode: 30,
  timeLenghtNormalMode: 60,
  timerModule: 120,
  gameMode: true,
  constGamemode: false,
}

export default function App() {

  const [settings, setSettings] = useState(defaultSettings)
  const settingsRef = useRef(settings);
  const gameTimer = useRef<number>(0)
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false)
  const [messageError, setMessageError] = useState<string>('')
  const [timerStop, setTimerStop] = useState<boolean>(true)
  const [maxQueue, setMaxQueue] = useState<number>(0) // максимальная длина очереди 

  const [parkings, setParkings] = useState(() => new Array(settings.countArr).fill({ timeOut: 0, timeIn: 0 },));

  useEffect(()=> {
    setParkings(() => new Array(settings.countArr).fill({ timeOut: 0, timeIn: 0 }))
    gameTimer.current = 0
  }, [timerStop])


  const [queue, setQueue] = useState<{ timeOut: number; timeIn: number; timeWait: number }[]>([])

  const [averageQueueTime, setAverageQueueTime] = useState<number[]>([]) // массив со значениями  ожидания в очереди, чтобы потом посчитать среднее по больнице
  const avg = averageQueueTime.reduce((all, item) => item + all / averageQueueTime.length, 0) // подсчёт среднего значения очереди
  const [time, setTime] = useState(0)

  const [rejectViezd, setRejectViezd] = useState(0)
  const [rejectQueue, setRejectQueue] = useState(0)
  const [countSuccesfulCar, setCountSuccesfulCar] = useState(0)

  const [carsApproved, setCarsApproved] = useState(0)
  const JobProcent = (parkings.filter((parking) => parking.timeOut > 0).length / parkings.length) * 100
  const [pribil, setPribil] = useState(0) // выручка
  const [nePribil, setNePribil] = useState(0) // расход
  const mezdy = pribil - nePribil // доход

  const BuyParking = () => {
    if (pribil >= 100) {
      setParkings(prev => [...prev, { timeOut: 0, timeIn: 0 }])
      setPribil(prev => prev - settings.priceCreateParking)
    }
  }

  let tick = 0

  const Tick = () => {
    setTime(prev => prev + 1)
    tick = tick + 1
    setNePribil(prev => prev + settings.parkingArenda * parkings.length)
    setParkings((prev) => {

      let actualInfo = prev
      const gameMode = settingsRef.current.gameMode;

      const freeIndex = actualInfo.findIndex(item => item.timeOut === 0)
      if ((freeIndex !== -1) && (tick % (gameMode ? settings.timeInteralInFastMode : settings.timeInteralInNormalMode) === 0)) {
        setCarsApproved(prev => prev + 1) 
        actualInfo = actualInfo.map((item, i) => {
          const rand = Math.round(Math.random() * (settings.toNum - settings.fromNum)) + settings.fromNum
          if (i === freeIndex) {
            setCountSuccesfulCar(prev => prev + 1)
            return { timeOut: rand, timeIn: rand }
          }
          else {
            return { ...item }
          }
        }
        )
      }



      setQueue((queueActual): any => {
        const rand = Math.round(Math.random() * (settings.toNum - settings.fromNum)) + settings.fromNum
        let queue = queueActual

        if (queue.filter((item) => item.timeWait >= settings.queueWaiting).length) { setRejectQueue(rejectViezd => rejectViezd + 1) }
        let queueDeleted = queue.filter((item) => item.timeWait < 10)

        if (freeIndex === -1) {
          if (queueDeleted.length < settings.queueLenght && (tick % (gameMode ? settings.timeInteralInFastMode : settings.timeInteralInNormalMode) === 0) && settings.queueLenght) {
            queueDeleted.push({ timeOut: rand, timeIn: rand, timeWait: 0 })
          } else setRejectViezd(rej => rej + 1)
        }

        let queueAdded = queueDeleted.map((item) => ({ ...item, timeWait: item.timeWait + 1 }))

        return queueAdded
      })

      actualInfo = actualInfo.map((info) => {
        if (info.timeOut === 1) {
          setPribil(prev => prev + info.timeIn * settings.tarifParking)
        }
        return info.timeOut > 0 ? { ...info, timeOut: info.timeOut - 1 } : { ...info }
      })

      return actualInfo
    })
  }

  useEffect(() => {
    if (timerStop) return;

    const idTimer = setInterval(Tick, 1000)

    return () => clearInterval(idTimer)

  }, [timerStop])

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);


  useEffect(() => {
    // для смены режима игры
    if (!settings.constGamemode) {  
      gameTimer.current = gameTimer.current + 1
      console.log(gameTimer.current)
      if ((gameTimer.current === settings.timeLenghtFastMode) && settings.gameMode) {
        setSettings(prev => ({ ...prev, ['gameMode']: !prev.gameMode })),
        gameTimer.current = 0
      } else if ((gameTimer.current === settings.timeLenghtNormalMode) && !settings.gameMode && time !== 0) (
        setSettings(prev => ({ ...prev, ['gameMode']: !prev.gameMode })),
        gameTimer.current = 0
      )
    }

    // для пуша машин из очереди в паркинг 
    const freeParking = parkings.findIndex(item => item.timeOut === 0)
    if (freeParking !== -1 && queue.length !== 0) {
      setAverageQueueTime(arrItem => [...arrItem, queue[0].timeWait])
      setQueue(prev => prev.slice(1))
      setParkings((prev) => {
        let actualInfo = prev
        actualInfo = actualInfo.map((item, i) => {
          if (i === freeParking) {
            return queue[0]
          } else
            return { ...item }
        })

        return actualInfo
      })
    }

    // для окончания симуляции
    if (time % settings.timerModule === 0 && time !== 0) {
      setTimerStop(true)
    }
  }, [time])

  useEffect(() => {
    if (queue.length > maxQueue) {
      setMaxQueue(queue.length)
    }
  }, [queue])

  type SettingsKey = keyof typeof defaultSettings

  const NumValidation = (value: any, parent: SettingsKey) => {
    if (value >= 0 && Number.isInteger(value)) {
      setMessageError('')
      return value
    } else {
      setMessageError('Число может быть только целым и положительным')
      return defaultSettings[parent]
    }
  }

  const MoneyValidation = (value: any, parent: SettingsKey) => {
    if (value >= 0) {
      setMessageError('')
      return value
    } else {
      setMessageError('Число может быть только положительным')
      return defaultSettings[parent]
    }
  }
  // валидация чтобы поле "до" было больше "от"
  useEffect(() => {
    if (settings.fromNum >= settings.toNum) {
      setSettings(prev => ({...prev, ['fromNum']: settings.toNum -1}))
    }
  }, [settings.fromNum])

  useEffect(()=> {
    if (settings.fromNum >= settings.toNum) {
      setSettings(prev => ({...prev, ['toNum']: settings.fromNum + 1}))
    }
  },[settings.toNum])


  return (
    <div className="main">
      <svg onClick={() => setModalIsOpen(true)} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-settings preview-icon icon"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" /></svg>
      <div>
        {timerStop ?

          <div>
            <button onClick={(() => setTimerStop(false))}>Начать моделирование</button>
            {queue.length || parkings.findIndex(item => item.timeOut > 0) !== -1 ?
              <div>
                <p>В очереди: {queue.length}</p>
                <p>На парковке: {parkings.reduce((sum, item) => item.timeOut > 0 ? sum + 1 : sum, 0)}</p>
              </div>
              :
              null
            }
          </div>
          :
          <button onClick={(() => setTimerStop(true))}>Закончить моделирование</button>
        }
        <p></p>
      </div>
      <div className="stats">
        <p>Доход: {pribil}</p>
        <p>Затраты: {nePribil}</p>
        <p>Прибыль: {mezdy}</p>
        <p>Текущий режим: {settings.gameMode ? 'Час-пик' : 'Обычный'}</p>
        <p>Принятых машин: {countSuccesfulCar}</p>
        <p>Отказы при въезде: {rejectViezd}</p>
        <p>Отказы в очереди: {rejectQueue}</p>
        <p>Cреднее время ожидания машин, заехавших из очереди {avg}</p>
        <p>Максимальную фактическую длину очереди {maxQueue}</p>
      </div>
      <h2>Парковка</h2>
      <div className='grid'>
        {parkings.map((item, key) =>
          <div key={key} className="parking">
            <p>Место парковки</p>
            <p>{item.timeOut}</p>
            <p style={{ color: item.timeOut ? "yellow" : "green" }}>{item.timeOut ? "Занято" : "Свободно"}</p>
          </div>
        )}
      </div>
      <button onClick={BuyParking}>Купить место</button>
      <h2>Очередь: {queue ? queue.length : 'пока что нет'}</h2>
      <div className="grid">
        {queue.map((item, key) =>
          <div key={key} className="parking">
            <p>Место очереди</p>
            <p>Время ожидания {item.timeWait}</p>
            <p>{item.timeOut}</p>
          </div>
        )}
      </div>
      {/* модальное окно */}
      {modalIsOpen ?
        <div className="modal">
          <svg onClick={() => setModalIsOpen(false)} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon2 lucide lucide-x preview-icon"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          <h3 className="center">Настройки</h3>
          <div className="settings">
            <div className="doubleOption">
              <p>минимальное и максимальное время стоянки</p>
              <div>
                <p>от</p>
                <input
                  type="number"
                  value={settings.fromNum}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['fromNum']: NumValidation(Number(e.target.value), 'fromNum') }))}
                />
                <p>до</p>
                <input
                  type="number"
                  value={settings.toNum}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['toNum']: NumValidation(Number(e.target.value), 'toNum') }))} />
              </div>
            </div>
            <div className="doubleOption">
              <p>длительность<br /> периодов </p>
              <div>
                <p>час пик</p>
                <input
                  type="number"
                  value={settings.timeLenghtFastMode}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['timeLenghtFastMode']: NumValidation(Number(e.target.value), 'timeLenghtFastMode') }))} />
                <p>обычный режим</p>
                <input
                  type="number"
                  value={settings.timeLenghtNormalMode}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['timeLenghtNormalMode']: NumValidation(Number(e.target.value), 'timeLenghtNormalMode') }))} />
              </div>
            </div>
            <div className="doubleOption">
              <p>интервалы приезда машин периодов</p>
              <div>
                <p>час пик</p>
                <input
                  type="number"
                  value={settings.timeInteralInFastMode}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['timeInteralInFastMode']: NumValidation(Number(e.target.value), 'timeInteralInFastMode') }))} />
                <p>обычный режим</p>
                <input
                  type="number"
                  value={settings.timeInteralInNormalMode}
                  onChange={(e) => setSettings(prev => ({ ...prev, ['timeInteralInNormalMode']: NumValidation(Number(e.target.value), 'timeInteralInNormalMode') }))} />
              </div>
            </div>
            <div>
              <p>Кол-во парковок</p>
              <input
                type="number"
                value={settings.countArr}
                onChange={(e) => setSettings(prev => ({ ...prev, ['countArr']: NumValidation(Number(e.target.value), 'countArr') }))} />
            </div>
            <div>
              <p>стоимость создания места</p>
              <input
                type="number"
                value={settings.priceCreateParking}
                onChange={(e) => setSettings(prev => ({ ...prev, ['priceCreateParking']: MoneyValidation(Number(e.target.value), 'priceCreateParking') }))} />
            </div>
            <div>
              <p>стоимость содержания места</p>
              <input
                type="number"
                value={settings.tarifParking}
                onChange={(e) => setSettings(prev => ({ ...prev, ['tarifParking']: MoneyValidation(Number(e.target.value), 'tarifParking') }))} />
            </div>
            <div>
              <p>тариф за секунду стоянки</p>
              <input
                type="number"
                value={settings.parkingArenda}
                onChange={(e) => setSettings(prev => ({ ...prev, ['parkingArenda']: MoneyValidation(Number(e.target.value), 'parkingArenda') }))} />
            </div>
            <div>
              <p>максимальную длина очереди</p>
              <input
                type="number"
                value={settings.queueLenght}
                onChange={(e) => setSettings(prev => ({ ...prev, ['queueLenght']: NumValidation(Number(e.target.value), 'queueLenght') }))} />
            </div>
            <div>
              <p>максимальное время ожидания</p>
              <input
                type="number"
                value={settings.queueWaiting}
                onChange={(e) => setSettings(prev => ({ ...prev, ['queueWaiting']: NumValidation(Number(e.target.value), 'queueWaiting') }))} />
            </div>
            <div>
              <p>продолжительность моделирования</p>
              <input
                type="number"
                value={settings.timerModule}
                onChange={(e) => setSettings(prev => ({ ...prev, ['timerModule']: NumValidation(Number(e.target.value), 'timerModule') }))} />
            </div>
          </div>
          <div className="errAndBtn">
            {messageError ?
              <div className="error">
                <p>{messageError}</p>
              </div>
              :
              null
            }
            <button className="center-btn" onClick={() => setSettings(defaultSettings)}>Восстановить настройки по умолчанию</button>
          </div>
        </div>
        :
        null
      }
    </div>
  );
}
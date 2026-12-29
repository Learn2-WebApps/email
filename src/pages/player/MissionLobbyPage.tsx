import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { missions } from '../../data/missions';
import { getCompletedMissions, getLocalHistory, getMissionHistory } from '../../lib/sessionStorage';
import type { MissionHistory } from '../../lib/sessionStorage';
import { Header } from '../../components/ui/Header';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const MissionLobbyPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { sessionCode, participantName, setMissionId } = useApp();
  
  const [completed, setCompleted] = useState<string[]>([]);
  const [history, setHistory] = useState<MissionHistory>(
    () => (code && participantName ? getLocalHistory(code, participantName) : {})
  );

  useEffect(() => {
    if (!code || code !== sessionCode || !participantName) {
      navigate('/', { replace: true });
      return;
    }

    const loadCompleted = async () => {
      const c = await getCompletedMissions(code, participantName);
      setCompleted(c);
    };
    loadCompleted();

    getMissionHistory(code, participantName).then(setHistory);
  }, [code, sessionCode, participantName, navigate]);

  const handleStartMission = (id: string) => {
    setMissionId(id);
    navigate(`/play/${code}/compose`);
  };

  // 저장된 마지막 결과를 결과 화면에 다시 띄웁니다.
  const handleReviewFeedback = (id: string) => {
    const { formData, scoreResult } = history[id];
    const toPeople = (names: string[] = []) => names.map((name) => ({ name }));
    sessionStorage.setItem(`result_${code}`, JSON.stringify(scoreResult));
    sessionStorage.setItem(`submission_${code}`, JSON.stringify({
      ...formData,
      to: toPeople(formData.to),
      cc: toPeople(formData.cc),
      bcc: toPeople(formData.bcc),
      attachments: (formData.attachments || []).map((currentName: string) => ({ currentName })),
    }));
    sessionStorage.setItem(`recorded_${code}`, '1');
    setMissionId(id);
    navigate(`/play/${code}/result`);
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header />
      
      <main className="flex-1 w-full max-w-[800px] mx-auto p-4 md:py-8 flex flex-col gap-6">
        <h2 className="text-2xl font-bold text-textPrimary mb-4">📋 진행 가능한 미션</h2>
        
        <div className="flex flex-col gap-4">
          {Object.values(missions).map((mission) => {
            const isCompleted = completed.includes(mission.id);
            const record = isCompleted ? history[mission.id] : undefined;
            const isLocked = !!(mission.unlockCondition && !completed.includes(mission.unlockCondition));
            
            return (
              <Card key={mission.id} className={`shadow-sm border transition-colors ${isLocked ? 'opacity-60 bg-gray-50 border-gray-200' : 'border-border hover:border-primary'}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-textPrimary">
                        {isLocked && <span className="mr-2">🔒</span>}
                        {mission.title}
                      </h3>
                      {isCompleted && (
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full whitespace-nowrap">
                          완료됨
                        </span>
                      )}
                      {record && (
                        <span className="text-xs font-bold bg-blue-50 text-primary px-2 py-1 rounded-full whitespace-nowrap">
                          {record.scoreResult.totalScore}점
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-textSecondary whitespace-pre-line line-clamp-2">
                      {mission.briefInfo ? mission.briefInfo : mission.intro}
                    </p>
                  </div>
                  
                  <div className="shrink-0 flex justify-end gap-2">
                    {record && (
                      <Button onClick={() => handleReviewFeedback(mission.id)}>
                        피드백 보기
                      </Button>
                    )}
                    <Button 
                      onClick={() => handleStartMission(mission.id)}
                      disabled={isLocked}
                      variant={isCompleted ? 'secondary' : 'primary'}
                      className={isLocked ? 'bg-gray-200 text-gray-500 border-gray-200' : ''}
                    >
                      {isLocked ? '잠김' : isCompleted ? '다시 도전하기' : '시작하기'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default MissionLobbyPage;

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import study_auto_review as review


class StudyReviewTest(unittest.TestCase):
    def test_reject_missing_option_or_wrong_answer(self):
        q={'id':1,'choices':['A','B'],'answers':[1],'visual':True}
        c={'title':'개념','answer':'정답','body':'규칙의 정답은 정답이다.','positions':[0,1,2],'newFact':True}
        r={'id':1,'answers':[1],'positions':['지문','맞음','틀림'],'visualReviewed':True,'concepts':[c]}
        self.assertEqual(review.validate_report({'reviewed':[r]},[q]),[r])
        for change in ({'answers':[2]},{'positions':['지문','맞음']},{'visualReviewed':False}):
            with self.assertRaises(ValueError):review.validate_report({'reviewed':[{**r,**change}]},[q])

    def test_new_paper_links_every_question_and_reuses_existing_fact(self):
        pool={'stem':'test','dates':[['old','2026-01-01']],'concepts':[['개념',[['기준은 정답이다.','정답','오답',0,1,'']],[[0,1,1]]]],'unlinked':[],'meta':{'questions':1,'choices':2,'images':0,'linked':1,'concepts':1,'cards':1,'drills':1,'rounds':1}}
        paper={'exam_id':'new','date':'2027-01-01','question_count':1,'questions':[{'number':1,'text':'기준은?','choices':[{'number':1,'text':'정답'},{'number':2,'text':'오답'}],'correct_answer':1}]}
        result={'reviewed':[{'id':1,'answers':[1],'positions':['기준','맞음','틀림'],'visualReviewed':False,'concepts':[{'title':'개념','answer':'정답','body':'기준은 정답이다.','other':'오답','positions':[0,1,2],'newFact':False}]}]}
        with tempfile.TemporaryDirectory() as d,patch.object(review,'cli_review',return_value=result):
            updated,_=review.pool_review(pool,paper,'test',Path(d),lambda q:[])
        self.assertEqual(updated['meta']['questions'],2)
        self.assertEqual(updated['meta']['linked'],2)
        self.assertEqual(updated['meta']['drills'],1)
        self.assertEqual(updated['concepts'][0][2][-1],[1,1,7])
        self.assertEqual(updated['reviewedPapers'],['new'])

if __name__=='__main__':unittest.main()

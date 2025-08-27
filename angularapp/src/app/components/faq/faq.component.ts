import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-faq',
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FaqComponent implements OnInit {
  searchTerm: string = '';

  faqs = [
    { question: 'How to apply for a cooking class?', answer: 'Go to the cooking classes page and click on "Apply" for your desired class.' },
    { question: 'Can I delete my applied cooking class?', answer: 'Yes, go to "My Applications" and click delete on the applied class you want to remove.' },
    { question: 'What happens after I apply for a class?', answer: 'Your request will be reviewed by the admin. You will be notified if it’s accepted or declined.' },
    { question: 'How can I check my class request status?', answer: 'Go to the "My Applications" section to view the status: Pending, Accepted, or Declined.' },
    { question: 'Can I apply for multiple classes?', answer: 'Yes, you can apply for multiple classes unless otherwise restricted by the admin.' },
    { question: 'How to delete my feedback?', answer: 'Navigate to the feedback section, find your feedback, and click the delete button.' },
    { question: 'How do I post feedback after a class?', answer: 'After attending a class, go to the feedback section and click "Post Feedback".' },
    { question: 'What to do if the feedback is not submitting?', answer: 'Ensure all required fields are filled and you are logged in. Try refreshing or contact support.' },
    { question: 'Can I edit my class request?', answer: 'No, editing is not allowed. You need to delete the request and apply again.' },
    { question: 'What if admin rejects my request?', answer: 'You can try applying for another class or wait for another session.' },
    { question: 'Can admin create new classes anytime?', answer: 'Yes, admin can create new cooking classes from the admin panel.' },
    { question: 'Who can manage feedbacks?', answer: 'Only users can post or delete their feedbacks. Admin can view all feedbacks.' },
    { question: 'Can admin delete a user request?', answer: 'Admin can only accept or reject a request. Deletion must be done by the user.' },
    { question: 'What is Cooking Hub?', answer: 'Cooking Hub is a platform where users can join cooking classes and share their feedback.' },
    { question: 'Is login required to apply for classes?', answer: 'Yes, you must be logged in as a user to apply for any cooking class.' },
    { question: 'Is there a limit to how many classes I can apply for?', answer: 'No fixed limit, but admin may restrict based on policy.' },
    { question: 'How often are new cooking classes added?', answer: 'It depends on the admin. Check back frequently for updates.' },
    { question: 'Can I contact the admin directly?', answer: 'Currently, there is no direct contact. Use the feedback section to raise concerns.' },
    { question: 'Do I get notified after approval?', answer: 'Yes, your class status will change to "Accepted", and optionally you may get an email or alert.' },
    { question: 'Can I use this app on mobile?', answer: 'Yes, the application is mobile-responsive and works across devices.' }
  ];

  filteredFaqs: any[] = [];

  ngOnInit() {
    this.filteredFaqs = this.faqs.map(faq => ({ ...faq, showAnswer: false }));
  }

  searchFaqs() {
    const term = this.searchTerm.toLowerCase();
    this.filteredFaqs = this.faqs
      .filter(faq =>
        faq.question.toLowerCase().includes(term)
      )
      .map(faq => ({ ...faq, showAnswer: false }));
  }

  toggleAnswer(faq: any) {
    faq.showAnswer = !faq.showAnswer;
  }
}

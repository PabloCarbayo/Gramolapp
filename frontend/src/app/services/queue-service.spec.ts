import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { QueueService } from './queue-service';

describe('QueueService', () => {
  let service: QueueService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [QueueService]
    });
    service = TestBed.inject(QueueService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get queue', () => {
    const dummyQueue = [{ title: 'Song 1' }, { title: 'Song 2' }];
    const barEmail = 'bar@test.com';

    service.getQueue(barEmail).subscribe(queue => {
      expect(queue.length).toBe(2);
      expect(queue).toEqual(dummyQueue);
    });

    const req = httpMock.expectOne(`http://127.0.0.1:8080/api/queue/${barEmail}`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyQueue);
  });

  it('should add to queue', () => {
    const item = { title: 'New Song' };

    service.addToQueue(item).subscribe(res => {
      expect(res).toEqual(item);
    });

    const req = httpMock.expectOne('http://127.0.0.1:8080/api/queue/add');
    expect(req.request.method).toBe('POST');
    req.flush(item);
  });
});

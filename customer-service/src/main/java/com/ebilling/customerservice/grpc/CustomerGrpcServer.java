package com.ebilling.customerservice.grpc;

import com.ebilling.customerservice.repositories.CustomerRepository;
import com.ebilling.grpc.customer.CustomerReply;
import com.ebilling.grpc.customer.CustomerRequest;
import com.ebilling.grpc.customer.CustomerServiceGrpc;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import org.springframework.grpc.server.service.GrpcService;

@GrpcService
public class CustomerGrpcServer extends CustomerServiceGrpc.CustomerServiceImplBase {
    private final CustomerRepository repo;

    public CustomerGrpcServer(CustomerRepository repo) { this.repo = repo; }

    @Override
    public void getCustomer(CustomerRequest request, StreamObserver<CustomerReply> responseObserver) {
        repo.findById(request.getId()).ifPresentOrElse(c -> {
            CustomerReply reply = CustomerReply.newBuilder()
                .setId(c.getId())
                .setNom(c.getNom())
                .setCin(c.getCin())
                .setTelephone(c.getTelephone())
                .setEmail(c.getEmail())
                .build();
            responseObserver.onNext(reply);
            responseObserver.onCompleted();
        }, () -> responseObserver.onError(
            Status.NOT_FOUND.withDescription("Client introuvable : " + request.getId()).asRuntimeException()));
    }
}
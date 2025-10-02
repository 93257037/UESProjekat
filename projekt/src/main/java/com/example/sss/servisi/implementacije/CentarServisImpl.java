package com.example.sss.servisi.implementacije;

import com.example.sss.model.Centar;
import com.example.sss.repozitorijumi.CentarRepozitorijum;
import com.example.sss.servisi.CentarServis;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CentarServisImpl implements CentarServis {

    @Autowired
    private CentarRepozitorijum centarRepozitorijum;

    @Override
    public List<Centar> getAll() {
        System.out.println(centarRepozitorijum.findAll());
        System.out.println("GGGGGGGGGGGGGGGGGGGGGGGGG");
        return centarRepozitorijum.findAll();
    }

}
